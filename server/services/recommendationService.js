const Job = require('../models/Job');
const CV = require('../models/CV');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const socket = require('../socket');

class RecommendationService {
  // Tìm việc làm phù hợp dựa trên CV
  async recommendJobsFromCV(userId, cvId) {
    try {
      const cv = await CV.findById(cvId);
      if (!cv) {
        throw new Error('CV không tồn tại');
      }

      // Lấy các kỹ năng và kinh nghiệm từ CV
      const skills = cv.skills || [];
      const experience = cv.experience;
      const education = cv.education;

      // Tìm các công việc phù hợp
      const jobs = await Job.find({
        status: 'active',
        $or: [
          { skills: { $in: skills } },
          { experience: experience },
          { education: education }
        ]
      })
      .limit(10)
      .populate('recruiterId', 'email profile.name profile.avatar');

      // Tạo thông báo cho người dùng
      if (jobs.length > 0) {
        const notification = new Notification({
          userId,
          type: 'job_recommendation',
          title: 'Việc làm phù hợp với bạn',
          message: `Chúng tôi tìm thấy ${jobs.length} việc làm phù hợp với CV của bạn`,
          data: { jobs: jobs.map(job => job._id) }
        });

        await notification.save();
        socket.sendNotification(userId, 'job_recommendation', { notification });
      }

      return jobs;
    } catch (error) {
      console.error('Error in recommendJobsFromCV:', error);
      throw error;
    }
  }

  // Tìm việc làm phù hợp dựa trên lịch sử ứng tuyển
  async recommendJobsFromHistory(userId) {
    try {
      // Lấy lịch sử ứng tuyển
      const applications = await Application.find({ userId })
        .populate('jobId');

      if (applications.length === 0) {
        return [];
      }

      // Lấy các ngành nghề và kỹ năng từ các công việc đã ứng tuyển
      const industries = [...new Set(applications.map(app => app.jobId.industry))];
      const skills = [...new Set(applications.flatMap(app => app.jobId.skills || []))];

      // Tìm các công việc tương tự
      const jobs = await Job.find({
        status: 'active',
        _id: { $nin: applications.map(app => app.jobId._id) }, // Loại bỏ các việc đã ứng tuyển
        $or: [
          { industry: { $in: industries } },
          { skills: { $in: skills } }
        ]
      })
      .limit(10)
      .populate('recruiterId', 'email profile.name profile.avatar');

      // Tạo thông báo cho người dùng
      if (jobs.length > 0) {
        const notification = new Notification({
          userId,
          type: 'job_recommendation',
          title: 'Việc làm phù hợp với bạn',
          message: `Chúng tôi tìm thấy ${jobs.length} việc làm dựa trên lịch sử ứng tuyển của bạn`,
          data: { jobs: jobs.map(job => job._id) }
        });

        await notification.save();
        socket.sendNotification(userId, 'job_recommendation', { notification });
      }

      return jobs;
    } catch (error) {
      console.error('Error in recommendJobsFromHistory:', error);
      throw error;
    }
  }
}

module.exports = new RecommendationService(); 