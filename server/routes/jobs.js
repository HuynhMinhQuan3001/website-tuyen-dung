// server/routes/jobs.js
const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Company = require('../models/Company');
const { auth, recruiter } = require('../middleware/auth');
const Application = require('../models/Application');

// @route   GET /api/jobs/highlighted
// @desc    Lấy danh sách công việc nổi bật
// @access  Public
router.get('/highlighted', async (req, res) => {
  try {
    // Lấy các công việc mới nhất
    const jobs = await Job.find({ status: 'active' })
      .sort({ postedDate: -1 })
      .limit(4)
      .populate('company');
    
    res.json(jobs);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/jobs/recruiter/myjobs
// @desc    Lấy danh sách tin tuyển dụng của nhà tuyển dụng
// @access  Private (Recruiter only)
router.get('/recruiter/myjobs', auth, recruiter, async (req, res) => {
  try {
    console.log('Fetching recruiter jobs for user:', req.user.id);
    const jobs = await Job.find({ recruiterId: req.user.id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'company',
        select: 'name logo location'
      });
    
    console.log('Found jobs:', jobs);
    res.json(jobs);
  } catch (error) {
    console.error('Error getting recruiter jobs:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách tin tuyển dụng' });
  }
});

// @route   GET /api/jobs/company/:companyId
// @desc    Lấy danh sách công việc của công ty
// @access  Public
router.get('/company/:companyId', async (req, res) => {
  try {
    const jobs = await Job.find({ 
      companyId: req.params.companyId,
      status: 'active'
    })
    .sort({ postedDate: -1 })
    .populate('company');
    
    res.json(jobs);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Không tìm thấy công ty' });
    }
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/jobs
// @desc    Lấy danh sách công việc có lọc
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      type, 
      location, 
      experience,
      education,
      status = 'active',
      search,
      keyword,
      industry,
      salary 
    } = req.query;

    // Tạo query
    let query = { status };
    
    // Lọc theo keyword (tìm kiếm trong title và description)
    if (keyword || search) {
      query.$or = [
        { title: { $regex: keyword || search, $options: 'i' } },
        { description: { $regex: keyword || search, $options: 'i' } }
      ];
    }
    
    // Lọc theo ngành nghề
    if (industry) {
      query.industry = industry;
    }
    
    // Lọc theo địa điểm
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    // Lọc theo lương
    if (salary) {
      const [min, max] = salary.split('-').map(Number);
      
      if (min && max) {
        // Tìm các công việc có mức lương chồng chéo với khoảng min-max
        query.$or = [
          { 'salary.min': { $lte: max }, 'salary.max': { $gte: min } },
          { 'salary.min': { $gte: min, $lte: max } },
          { 'salary.max': { $gte: min, $lte: max } }
        ];
      } else if (min) {
        // Tìm các công việc có mức lương tối đa >= min
        query['salary.max'] = { $gte: min };
      } else if (max) {
        // Tìm các công việc có mức lương tối thiểu <= max
        query['salary.min'] = { $lte: max };
      }
    }

    // Thêm các điều kiện tìm kiếm khác
    if (type) query.type = type;
    if (experience) query.experience = experience;
    if (education) query.education = education;

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('company');

    const count = await Job.countDocuments(query);

    res.json({
      jobs,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      pages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Lấy chi tiết công việc
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company');
    
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy công việc' });
    }
    
    // Tìm các công việc tương tự (cùng ngành hoặc cùng công ty)
    const similarJobs = await Job.find({
      _id: { $ne: job._id }, // Không lấy công việc hiện tại
      status: 'active',
      $or: [
        { industry: job.industry },
        { companyId: job.companyId }
      ]
    })
    .limit(3)
    .populate('company');
    
    res.json({
      job,
      similarJobs
    });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Không tìm thấy công việc' });
    }
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   POST /api/jobs
// @desc    Tạo bài đăng tuyển dụng mới
// @access  Private (Recruiter only)
router.post('/', auth, recruiter, async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      recruiterId: req.user.id,
      status: 'active',
      postedDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Validate required fields
    const requiredFields = ['title', 'company', 'location', 'type', 'description', 'requirements', 'benefits'];
    const missingFields = requiredFields.filter(field => !jobData[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        message: `Vui lòng điền đầy đủ thông tin: ${missingFields.join(', ')}` 
      });
    }

    // Validate salary
    if (jobData.salary) {
      if (jobData.salary.min && jobData.salary.max && 
          Number(jobData.salary.min) > Number(jobData.salary.max)) {
        return res.status(400).json({ 
          message: 'Lương tối thiểu không thể lớn hơn lương tối đa' 
        });
      }
    }

    // Validate deadline
    if (jobData.deadline) {
      const deadline = new Date(jobData.deadline);
      const today = new Date();
      if (deadline < today) {
        return res.status(400).json({ 
          message: 'Hạn nộp hồ sơ không thể là ngày trong quá khứ' 
        });
      }
    }

    const job = new Job(jobData);
    await job.save();

    // Populate company data before sending response
    await job.populate('company');

    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Lỗi server khi tạo tin tuyển dụng' });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Cập nhật bài đăng tuyển dụng
// @access  Private (Recruiter only)
router.put('/:id', auth, async (req, res) => {
  try {
    // Kiểm tra role
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Không có quyền chỉnh sửa' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy bài đăng' });
    }

    // Kiểm tra quyền sở hữu
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền chỉnh sửa bài đăng này' });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedJob);
  } catch (error) {
    console.error(error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      res.status(400).json({ message: messages.join(', ') });
    } else {
      res.status(500).json({ message: 'Lỗi server' });
    }
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Xóa bài đăng tuyển dụng
// @access  Private (Recruiter only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Kiểm tra role
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Không có quyền xóa' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy bài đăng' });
    }

    // Kiểm tra quyền sở hữu
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền xóa bài đăng này' });
    }

    await job.remove();
    res.json({ message: 'Đã xóa bài đăng thành công' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/jobs/:id/stats
// @desc    Get statistics for a specific job
// @access  Private
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const jobId = req.params.id;

    // Validate job exists and belongs to recruiter
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' });
    }

    if (req.user.role === 'recruiter' && job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền xem thống kê của tin tuyển dụng này' });
    }

    // Get applications statistics
    const applications = await Application.find({ jobId });
    
    const stats = {
      totalApplications: applications.length,
      statusCounts: {
        pending: 0,
        reviewing: 0,
        interviewed: 0,
        accepted: 0,
        rejected: 0
      },
      recentApplications: await Application.find({ jobId })
        .sort({ appliedDate: -1 })
        .limit(5)
        .populate('userId', 'email profile')
        .populate('cvId'),
      viewCount: job.viewCount || 0,
      savedCount: job.savedCount || 0,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      isActive: job.isActive
    };

    // Count applications by status
    applications.forEach(app => {
      if (stats.statusCounts.hasOwnProperty(app.status)) {
        stats.statusCounts[app.status]++;
      }
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting job stats:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;