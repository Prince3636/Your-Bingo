const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const rooms = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinRoom', (roomId, user) => {
    socket.join(roomId);
    if (!rooms[roomId]) {
      rooms[roomId] = { players: [] };
    }
    rooms[roomId].players.push(user);
    io.to(roomId).emit('roomUpdate', rooms[roomId]);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Remove from rooms
    for (const roomId in rooms) {
      rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
      io.to(roomId).emit('roomUpdate', rooms[roomId]);
    }
  });

  // For game state updates, since it's client-managed, perhaps relay
  socket.on('gameStateUpdate', (roomId, gameState) => {
    socket.to(roomId).emit('gameStateUpdate', gameState);
  });
});

server.listen(4000, () => {
  console.log('Server running on port 4000');
});
