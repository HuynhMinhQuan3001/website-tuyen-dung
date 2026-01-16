// server/routes/applications.js
const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const CV = require('../models/CV');
const { auth, recruiter, candidate } = require('../middleware/auth');

// Debug middleware for this router
router.use((req, res, next) => {
  console.log('Applications Route:', {
    path: req.path,
    method: req.method,
    userId: req.user?._id,
    userRole: req.user?.role,
    headers: req.headers,
    params: req.params,
    query: req.query,
    url: req.url
  });
  next();
});

// IMPORTANT: More specific routes MUST come first
// @route   GET /api/applications/status/:jobId
// @desc    Check application status for a specific job
// @access  Private
router.get('/status/:jobId', auth, async (req, res) => {
  try {
    console.log('Checking application status for job:', {
      jobId: req.params.jobId,
      userId: req.user?._id,
      userRole: req.user?.role,
      headers: req.headers,
      url: req.url
    });

    // Validate jobId
    if (!req.params.jobId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        message: 'Invalid job ID format',
        jobId: req.params.jobId
      });
    }

    // First check if job exists
    const job = await Job.findById(req.params.jobId).select('title').lean();
    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found',
        jobId: req.params.jobId
      });
    }

    // Find application for this job and user
    const application = await Application.findOne({
      userId: req.user._id,
      jobId: req.params.jobId
    })
    .select('status appliedDate')
    .lean();
    
    console.log('Query result:', {
      userId: req.user._id,
      jobId: req.params.jobId,
      application: application,
      url: req.url
    });

    if (!application) {
      return res.status(404).json({ 
        message: 'No application found',
        details: {
          userId: req.user._id,
          jobId: req.params.jobId,
          jobTitle: job.title
        }
      });
    }
    
    res.json(application);
  } catch (error) {
    console.error('Error in /status/:jobId:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid job ID format' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/applications
// @desc    Lấy danh sách đơn ứng tuyển (cho cả candidate và recruiter)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Getting applications for user:', {
      userId: req.user.id,
      role: req.user.role
    });

    let applications = [];

    if (req.user.role === 'candidate') {
      // Lấy đơn ứng tuyển của ứng viên
      applications = await Application.find({ userId: req.user.id })
        .populate({
          path: 'jobId',
          select: 'title company location salary type experience description requirements benefits',
          populate: {
            path: 'company',
            select: 'name logo'
          }
        })
        .populate('cvId')
        .sort({ appliedDate: -1 });

      console.log('Found applications for candidate:', applications.length);
    } else if (req.user.role === 'recruiter') {
      // Lấy danh sách job của nhà tuyển dụng
      const jobs = await Job.find({ recruiterId: req.user.id }).select('_id');
      const jobIds = jobs.map(job => job._id);

      console.log('Found jobs for recruiter:', jobIds.length);

      if (jobIds.length > 0) {
        // Lấy đơn ứng tuyển cho các job của nhà tuyển dụng
        applications = await Application.find({ jobId: { $in: jobIds } })
          .populate({
            path: 'jobId',
            select: 'title company location salary type experience description requirements benefits',
            populate: {
              path: 'company',
              select: 'name logo'
            }
          })
          .populate({
            path: 'userId',
            select: 'email profile'
          })
          .populate('cvId')
          .sort({ appliedDate: -1 });

        console.log('Found applications for recruiter jobs:', applications.length);
      }
    }

    // Lọc bỏ các application không hợp lệ
    const filteredApplications = applications.filter(app => app.jobId && app.userId);

    res.json({
      success: true,
      data: filteredApplications
    });
  } catch (error) {
    console.error('Error loading applications:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/applications/:id
// @desc    Lấy chi tiết đơn ứng tuyển
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'userId',
        select: '_id profile.name profile.avatar email profile.phone profile.address'
      })
      .populate({
        path: 'jobId',
        select: 'title company location salary type experience description requirements benefits',
        populate: {
          path: 'company',
          select: 'name logo'
        }
      })
      .populate('cvId');
    
    if (!application) {
      return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
    }
    
    // Kiểm tra quyền truy cập
    if (req.user.role === 'candidate' && application.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền xem đơn ứng tuyển này' });
    }
    
    if (req.user.role === 'recruiter') {
      // Kiểm tra xem công việc có thuộc về nhà tuyển dụng không
      const job = await Job.findById(application.jobId);
      if (!job || job.recruiterId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Không có quyền xem đơn ứng tuyển này' });
      }
    }
    
    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
    }
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   POST /api/applications
// @desc    Ứng tuyển công việc
// @access  Private (Candidate only)
router.post('/', auth, candidate, async (req, res) => {
  try {
    const { jobId, cvId, coverLetter } = req.body;
    
    // Kiểm tra công việc có tồn tại
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Không tìm thấy công việc' });
    }
    
    // Kiểm tra CV có tồn tại và thuộc về ứng viên
    const cv = await CV.findOne({ _id: cvId, userId: req.user.id });
    if (!cv) {
      return res.status(400).json({ message: 'CV không hợp lệ' });
    }
    
    // Kiểm tra ứng viên đã ứng tuyển công việc này chưa
    const applicationExists = await Application.findOne({
      userId: req.user.id,
      jobId
    });
    
    if (applicationExists) {
      return res.status(400).json({ message: 'Bạn đã ứng tuyển công việc này rồi' });
    }
    
    // Tạo đơn ứng tuyển mới
    const application = new Application({
      userId: req.user.id,
      jobId,
      cvId,
      coverLetter
    });
    
    await application.save();
    
    res.status(201).json({
      success: true,
      message: 'Ứng tuyển thành công',
      application
    });
  } catch (error) {
    console.error(error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      res.status(400).json({ message: messages.join(', ') });
    } else if (error.kind === 'ObjectId') {
      res.status(404).json({ message: 'Không tìm thấy công việc hoặc CV' });
    } else {
      res.status(500).json({ message: 'Lỗi server' });
    }
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Cập nhật trạng thái đơn ứng tuyển
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'jobId',
        select: 'recruiterId'
      });

    if (!application) {
      return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
    }

    // Kiểm tra quyền: chỉ recruiter của job mới được cập nhật
    if (application.jobId.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền cập nhật đơn ứng tuyển này' });
    }

    application.status = status;
    await application.save();

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật trạng thái' });
  }
});

// @route   DELETE /api/applications/:id
// @desc    Hủy đơn ứng tuyển (dành cho ứng viên)
// @access  Private (Candidate only)
router.delete('/:id', auth, candidate, async (req, res) => {
  try {
    // Tìm đơn ứng tuyển
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
    }
    
    // Kiểm tra quyền truy cập
    if (application.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền hủy đơn ứng tuyển này' });
    }
    
    await application.deleteOne();
    
    res.json({ message: 'Đã hủy đơn ứng tuyển' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
    }
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get applications for a specific job (recruiter only)
// @access  Private (Recruiter only)
router.get('/job/:jobId', auth, recruiter, async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      recruiterId: req.user.id
    });
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found or access denied' });
    }
    
    const applications = await Application.find({ jobId: req.params.jobId })
      .sort({ appliedDate: -1 })
      .populate({
        path: 'userId',
        select: '_id profile.name profile.avatar email'
      })
      .populate('cvId');
    
    res.json(applications);
  } catch (error) {
    console.error('Error in /job/:jobId:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;