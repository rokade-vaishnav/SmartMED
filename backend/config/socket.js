// Socket.io real-time: video consultation signaling + chat
module.exports = (io) => {
  const rooms = {};

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // Join consultation room
    socket.on('join-room', ({ roomId, userId, role }) => {
      socket.join(roomId);
      rooms[roomId] = rooms[roomId] || [];
      rooms[roomId].push({ socketId: socket.id, userId, role });
      socket.to(roomId).emit('user-joined', { userId, role, socketId: socket.id });
    });

    // WebRTC signaling
    socket.on('offer', ({ roomId, offer, to }) => {
      socket.to(to).emit('offer', { offer, from: socket.id });
    });
    socket.on('answer', ({ answer, to }) => {
      socket.to(to).emit('answer', { answer, from: socket.id });
    });
    socket.on('ice-candidate', ({ candidate, to }) => {
      socket.to(to).emit('ice-candidate', { candidate, from: socket.id });
    });

    // Chat messages during consultation
    socket.on('chat-message', ({ roomId, message, sender, senderName }) => {
      io.to(roomId).emit('chat-message', { message, sender, senderName, time: new Date() });
    });

    // Medicine reminder acknowledgment
    socket.on('reminder-ack', ({ reminderId, userId }) => {
      console.log(`Reminder ${reminderId} acknowledged by ${userId}`);
    });

    socket.on('disconnect', () => {
      Object.keys(rooms).forEach(roomId => {
        rooms[roomId] = rooms[roomId]?.filter(u => u.socketId !== socket.id);
        socket.to(roomId).emit('user-left', { socketId: socket.id });
      });
    });
  });
};
