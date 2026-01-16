// server/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware xác thực token
const auth = async (req, res, next) => {
  try {
    // Lấy token từ header hoặc cookie
    let token = req.header('Authorization')?.replace('Bearer ', '') || req.cookies.token;
    
    if (!token) {
      console.log('Auth failed: No token provided');
      return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'concacon_secret_key');
    
    // Tìm user - Sửa lại cách lấy ID từ decoded token
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      console.log('Auth failed: User not found');
      return res.status(401).json({ message: 'Người dùng không tồn tại' });
    }

    console.log('Auth successful:', { userId: user._id, role: user.role });

    // Thêm thông tin user vào request
    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Token không hợp lệ' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token đã hết hạn' });
    }
    res.status(401).json({ message: 'Xác thực thất bại', error: err.message });
  }
};

// Middleware kiểm tra role recruiter
const recruiter = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập để thực hiện thao tác này' });
    }

    if (req.user.role !== 'recruiter') {
      console.log('Access denied: User is not a recruiter -', req.user._id);
      return res.status(403).json({ message: 'Chỉ nhà tuyển dụng mới có quyền thực hiện thao tác này' });
    }
    next();
  } catch (error) {
    console.error('Recruiter middleware error:', error);
    res.status(500).json({ message: 'Lỗi server khi kiểm tra quyền', error: error.message });
  }
};

// Middleware kiểm tra role candidate
const candidate = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập để thực hiện thao tác này' });
    }

    if (req.user.role !== 'candidate') {
      console.log('Access denied: User is not a candidate -', req.user._id);
      return res.status(403).json({ message: 'Chỉ ứng viên mới có quyền thực hiện thao tác này' });
    }
    next();
  } catch (error) {
    console.error('Candidate middleware error:', error);
    res.status(500).json({ message: 'Lỗi server khi kiểm tra quyền', error: error.message });
  }
};

module.exports = {
  auth,
  recruiter,
  candidate
};