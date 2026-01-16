const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

// @route   GET /api/notifications
// @desc    Lấy danh sách thông báo của người dùng
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   PUT /api/notifications/read
// @desc    Đánh dấu thông báo đã đọc
// @access  Private
router.put('/read', auth, async (req, res) => {
  try {
    const { notificationIds } = req.body;
    
    await Notification.updateMany(
      {
        _id: { $in: notificationIds },
        user: req.user.id
      },
      { $set: { read: true } }
    );
    
    res.json({ message: 'Đã cập nhật trạng thái thông báo' });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   DELETE /api/notifications
// @desc    Xóa thông báo
// @access  Private
router.delete('/', auth, async (req, res) => {
  try {
    const { notificationIds } = req.body;
    
    await Notification.deleteMany({
      _id: { $in: notificationIds },
      user: req.user.id
    });
    
    res.json({ message: 'Đã xóa thông báo' });
  } catch (error) {
    console.error('Error deleting notifications:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router; 