const socketIO = require('socket.io');

let io;

module.exports = {
  init: (server) => {
    io = socketIO(server, {
      cors: {
        origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005', 'http://localhost:3006'],
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // Lưu userId vào socket khi user đăng nhập
      socket.on('login', (userId) => {
        socket.userId = userId;
        socket.join(`user:${userId}`);
      });

      // Rời phòng khi đăng xuất
      socket.on('logout', () => {
        if (socket.userId) {
          socket.leave(`user:${socket.userId}`);
          socket.userId = null;
        }
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });

    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  },

  // Gửi thông báo cho user cụ thể
  sendNotification: (userId, type, data) => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    io.to(`user:${userId}`).emit('notification', { type, data });
  }
}; 