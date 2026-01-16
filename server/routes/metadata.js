const express = require('express');
const router = express.Router();

// @route   GET /api/metadata/industries
// @desc    Get list of industries
// @access  Public
router.get('/industries', async (req, res) => {
  try {
    const industries = [
      'Công nghệ thông tin',
      'Marketing',
      'Tài chính - Kế toán',
      'Y tế - Dược phẩm',
      'Giáo dục - Đào tạo',
      'Bán lẻ - Dịch vụ',
      'Sản xuất - Chế tạo',
      'Xây dựng - Bất động sản',
      'Du lịch - Khách sạn',
      'Logistics - Vận tải'
    ];
    
    res.json(industries);
  } catch (error) {
    console.error('Error fetching industries:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/metadata/locations
// @desc    Get list of locations
// @access  Public
router.get('/locations', async (req, res) => {
  try {
    const locations = [
      'Hà Nội',
      'TP. Hồ Chí Minh',
      'Đà Nẵng',
      'Hải Phòng',
      'Cần Thơ',
      'Bình Dương',
      'Đồng Nai',
      'Quảng Ninh',
      'Bắc Ninh',
      'Hải Dương'
    ];
    
    res.json(locations);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router; 