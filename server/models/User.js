// server/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: false, // Không bắt buộc nếu đăng nhập bằng Gmail
  },
  role: {
    type: String,
    enum: ['candidate', 'recruiter'],
    default: 'candidate',
  },
  profile: {
    name: String,
    phone: String,
    address: String,
    avatar: String,
    title: String,
    bio: String,
    skills: [String],
    education: String,
    experience: String,
    dateOfBirth: Date,
    gender: String,
    nationality: String,
    languages: [String],
    socialLinks: {
      linkedin: String,
      github: String,
      portfolio: String,
    },
    professionalSummary: String,
    certifications: [{
      name: String,
      issuer: String,
      date: Date,
      url: String,
    }],
  },
}, {
  timestamps: true,
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET || 'concacon_secret_key',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

module.exports = mongoose.model('User', userSchema);