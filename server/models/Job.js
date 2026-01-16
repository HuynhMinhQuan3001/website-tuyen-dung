// server/models/Job.js
const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  location: { type: String, required: true },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  requirements: { type: String, required: true },
  benefits: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['full-time', 'part-time', 'contract', 'remote', 'freelance', 'internship'], 
    required: true 
  },
  experience: { 
    type: String,
    required: true,
    trim: true
  },
  education: {
    type: String,
    enum: ['high-school', 'bachelor', 'master', 'phd', 'other'],
    default: 'bachelor'
  },
  industry: {
    type: String,
    required: true,
    trim: true
  },
  level: {
    type: String,
    enum: ['intern', 'fresher', 'junior', 'middle', 'senior', 'lead', 'manager'],
    default: 'junior'
  },
  skills: [{
    type: String,
    trim: true
  }],
  salary: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'VND' },
    isNegotiable: { type: Boolean, default: false }
  },
  deadline: Date,
  status: { 
    type: String, 
    enum: ['draft', 'active', 'closed', 'expired'],
    default: 'active' 
  },
  viewCount: { type: Number, default: 0 },
  savedCount: { type: Number, default: 0 },
  applicationCount: { type: Number, default: 0 },
  isHighlighted: { type: Boolean, default: false },
  postedDate: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Middleware cập nhật ngày chỉnh sửa
JobSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updatedAt: Date.now() });
  next();
});

// Tạo chỉ mục để tối ưu tìm kiếm
JobSchema.index({ title: 'text', description: 'text' });
JobSchema.index({ location: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ type: 1 });
JobSchema.index({ industry: 1 });
JobSchema.index({ level: 1 });
JobSchema.index({ 'salary.min': 1, 'salary.max': 1 });
JobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Job', JobSchema);