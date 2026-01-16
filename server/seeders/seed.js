const mongoose = require('mongoose');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const bcrypt = require('bcryptjs');

const connectDB = require('../config/db');

const seedData = async () => {
  try {
    // Kết nối database
    await connectDB();
    
    // Xóa dữ liệu cũ
    await User.deleteMany();
    await Company.deleteMany();
    await Job.deleteMany();

    // Tạo recruiter
    const recruiter = await User.create({
      email: 'recruiter@example.com',
      password: '123456',
      role: 'recruiter',
      profile: {
        name: 'HR Manager',
        avatar: '/images/default-avatar.svg'
      }
    });

    // Tạo candidate
    const candidate = await User.create({
      email: 'candidate@example.com', 
      password: '123456',
      role: 'candidate',
      profile: {
        name: 'John Doe',
        avatar: '/images/default-avatar.svg'
      }
    });

    // Tạo company
    const company = await Company.create({
      name: 'Tech Company',
      description: 'A leading technology company',
      industry: 'Technology',
      location: 'Ho Chi Minh City',
      website: 'https://example.com',
      logo: '/images/default-company-logo.svg',
      coverImage: '/images/default-company-cover.svg',
      size: '100-500',
      foundedYear: 2010,
      userId: recruiter._id
    });

    // Tạo jobs
    const jobs = await Job.create([
      {
        title: 'Frontend Developer',
        company: company._id,
        location: 'Ho Chi Minh City',
        type: 'fulltime',
        experience: '2-4 years',
        salary: {
          min: 1000,
          max: 2000,
          currency: 'USD'
        },
        description: 'We are looking for a Frontend Developer...',
        requirements: 'React, JavaScript, HTML, CSS',
        benefits: 'Competitive salary, Health insurance',
        skills: ['React', 'JavaScript', 'HTML', 'CSS'],
        recruiterId: recruiter._id,
        status: 'active',
        highlighted: true
      },
      {
        title: 'Backend Developer',
        company: company._id,
        location: 'Ho Chi Minh City',
        type: 'fulltime',
        experience: '3-5 years',
        salary: {
          min: 1500,
          max: 2500,
          currency: 'USD'
        },
        description: 'We are looking for a Backend Developer...',
        requirements: 'Node.js, Express, MongoDB',
        benefits: 'Competitive salary, Health insurance',
        skills: ['Node.js', 'Express', 'MongoDB'],
        recruiterId: recruiter._id,
        status: 'active',
        highlighted: true
      }
    ]);

    console.log('Data seeded successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData(); 