const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// @route   POST /api/auth/register
// @desc    Đăng ký người dùng (hỗ trợ Gmail)
// @access  Public
router.post('/register', async (req, res) => {
  try {
    console.log('Register request body:', req.body);
    const { email, password, role, profile, isGoogleAuth } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Vui lòng cung cấp email' });
    }
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email không hợp lệ' });
    }

    if (!isGoogleAuth && !password) {
      return res.status(400).json({ message: 'Vui lòng nhập mật khẩu' });
    }
    if (!isGoogleAuth && password.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    let user = await User.findOne({ email });
    if (user) {
      if (isGoogleAuth) {
        const token = user.getSignedJwtToken();
        return res.status(200).json({
          success: true,
          token,
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            profile: user.profile,
          },
        });
      }
      return res.status(400).json({ message: 'Email đã được sử dụng' });
    }

    user = new User({
      email,
      password: isGoogleAuth ? undefined : password,
      role: role || 'candidate',
      profile: profile || {
        name: email.split('@')[0],
        avatar: '/default-avatar.png',
      },
    });

    await user.save();
    console.log('User created:', { id: user.id, email: user.email, role: user.role });

    const token = user.getSignedJwtToken();
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   POST /api/auth/login
// @desc    Đăng nhập người dùng (hỗ trợ Gmail)
// @access  Public
router.post('/login', async (req, res) => {
  try {
    console.log('Login request body:', req.body);
    const { email, password, isGoogleAuth } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Vui lòng nhập email' });
    }
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email không hợp lệ' });
    }

    let user = await User.findOne({ email }).select('+password');
    if (!user && isGoogleAuth) {
      user = new User({
        email,
        role: 'candidate',
        profile: {
          name: email.split('@')[0],
          avatar: '/default-avatar.png',
        },
      });
      await user.save();
    } else if (!user) {
      console.log('Login failed: User not found -', email);
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    if (!isGoogleAuth) {
      if (!password) {
        return res.status(400).json({ message: 'Vui lòng nhập mật khẩu' });
      }
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        console.log('Login failed: Invalid password -', email);
        return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng' });
      }
    }

    console.log('Login successful:', { id: user.id, email: user.email, role: user.role });

    const token = user.getSignedJwtToken();
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   GET /api/auth/me
// @desc    Lấy thông tin user hiện tại
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }
    console.log('Fetched user info:', { id: user.id, email: user.email, role: user.role });
    res.json({
      success: true,
      user,
    });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// @route   POST /api/auth/logout
// @desc    Đăng xuất
// @access  Public
router.post('/logout', (req, res) => {
  console.log('User logging out');
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
  });
  res.json({ success: true, message: 'Đăng xuất thành công' });
});

// @route   POST /api/auth/reset-password
// @desc    Cập nhật mật khẩu mới vào MongoDB sau khi reset qua Firebase
// @access  Public
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng cung cấp email và mật khẩu mới' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng với email này' });
    }

    user.password = newPassword;
    await user.save();

    console.log('Password updated for user:', { email: user.email });

    res.json({ success: true, message: 'Mật khẩu đã được cập nhật thành công' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Lỗi server khi cập nhật mật khẩu', error: err.message });
  }
});

module.exports = router;