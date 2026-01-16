// server/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('Đang kết nối đến MongoDB...');
    console.log('URI:', process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/concacon');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/concacon', {
      serverSelectionTimeoutMS: 5000, // Timeout sau 5 giây nếu không kết nối được
      socketTimeoutMS: 45000, // Timeout sau 45 giây nếu không có phản hồi
    });

    console.log(`MongoDB đã kết nối thành công: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('Lỗi kết nối MongoDB:');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

module.exports = connectDB;