const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');
const Company = require('./models/Company');
const Application = require('./models/Application');
const CV = require('./models/CV');
const connectDB = require('./config/db');

const createSeedData = async () => {
  try {
    console.log('Bắt đầu tạo dữ liệu mẫu...');
    
    // Kết nối database
    await connectDB();
    console.log('Kết nối MongoDB thành công');

    // Xóa dữ liệu cũ
    await Promise.all([
      User.deleteMany(),
      Job.deleteMany(),
      Company.deleteMany(),
      Application.deleteMany(),
      CV.deleteMany()
    ]);
    console.log('Đã xóa dữ liệu cũ');

    console.log('Tạo người dùng mẫu...');
    // Tạo user recruiter
    const recruiter = await User.create({
      email: 'recruiter@example.com',
      password: await bcrypt.hash('123456', 10),
      role: 'recruiter',
      profile: {
        name: 'Nhà tuyển dụng',
        phone: '0123456789',
        avatar: '/images/default-avatar.png'
      }
    });

    // Tạo user candidate
    const candidate = await User.create({
      email: 'candidate@example.com',
      password: await bcrypt.hash('123456', 10),
      role: 'candidate',
      profile: {
        name: 'Ứng viên',
        phone: '0987654321',
        avatar: '/images/default-avatar.png'
      }
    });

    console.log('Tạo công ty mẫu...');
    // Tạo company
    const company = await Company.create({
      name: 'Công ty ABC',
      logo: '/images/default-company-logo.png',
      description: 'Công ty công nghệ hàng đầu',
      size: '100-500',
      website: 'https://abc.com',
      industry: 'IT',
      location: 'Hà Nội',
      userId: recruiter._id
    });

    console.log('Tạo việc làm mẫu...');
    // Tạo job
    const job = await Job.create({
      title: 'Senior Developer',
      company: company._id,
      recruiterId: recruiter._id,
      description: 'Chúng tôi đang tìm kiếm Senior Developer',
      requirements: 'Có kinh nghiệm 5 năm',
      benefits: 'Lương thưởng hấp dẫn',
      salary: {
        min: 1000,
        max: 2000,
        currency: 'USD'
      },
      location: 'Hà Nội',
      type: 'fulltime',
      status: 'active'
    });

    console.log('Tạo CV mẫu...');
    // Tạo CV
    const cv = await CV.create({
      userId: candidate._id,
      title: 'CV IT',
      content: 'Kinh nghiệm làm việc...',
      template: 'basic'
    });

    console.log('Tạo đơn ứng tuyển mẫu...');
    // Tạo application
    await Application.create({
      userId: candidate._id,
      jobId: job._id,
      cvId: cv._id,
      status: 'pending',
      coverLetter: 'Tôi mong muốn được làm việc tại công ty'
    });

    console.log('Đã tạo dữ liệu mẫu thành công');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi tạo dữ liệu mẫu:');
    console.error('Tên lỗi:', error.name);
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

createSeedData();