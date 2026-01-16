const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { auth } = require('../middleware/auth');
const socket = require('../socket');

// @route   GET /api/messages/:jobId
// @desc    Lấy lịch sử tin nhắn của một công việc
// @access  Private
router.get('/:jobId', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      jobId: req.params.jobId,
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    })
    .sort({ createdAt: -1 })
    .populate('sender', 'email profile.name profile.avatar')
    .populate('receiver', 'email profile.name profile.avatar');

    res.json(messages);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   POST /api/messages
// @desc    Gửi tin nhắn mới
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, jobId, content, attachments } = req.body;

    const message = new Message({
      sender: req.user.id,
      receiver: receiverId,
      jobId,
      content,
      attachments: attachments || []
    });

    await message.save();

    // Populate thông tin người gửi và người nhận
    await message.populate('sender', 'email profile.name profile.avatar');
    await message.populate('receiver', 'email profile.name profile.avatar');

    // Gửi thông báo real-time cho người nhận
    socket.sendNotification(receiverId, 'new_message', {
      message,
      jobId
    });

    res.status(201).json(message);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   PUT /api/messages/read
// @desc    Đánh dấu tin nhắn đã đọc
// @access  Private
router.put('/read', auth, async (req, res) => {
  try {
    const { messageIds } = req.body;

    await Message.updateMany(
      {
        _id: { $in: messageIds },
        receiver: req.user.id
      },
      { isRead: true }
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router; 