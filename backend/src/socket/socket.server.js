const { Server } = require("socket.io");
const socketAuthMiddleware = require("../middleware/socketAuth.middleware");
const realtimeService = require("../services/realtime.service");

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    },
  });

  // Attach io to the singleton realtime service
  realtimeService.setIO(io);

  // Authenticate connections
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log(`⚡ User connected: ${socket.user.username} (${socket.id})`);

    // Let user join their personal room for notifications
    socket.join(`user:${socket.user._id.toString()}`);

    // Join repository room
    socket.on("joinRepository", (repositoryId) => {
      socket.join(repositoryId);
      console.log(`Socket ${socket.id} joined repo ${repositoryId}`);
      
      realtimeService.emitPresenceUpdate(repositoryId, "update", {
        userId: socket.user._id,
        username: socket.user.username,
        repositoryId,
        status: "online"
      });
    });

    socket.on("leaveRepository", (repositoryId) => {
      socket.leave(repositoryId);
      console.log(`Socket ${socket.id} left repo ${repositoryId}`);
      
      realtimeService.emitPresenceUpdate(repositoryId, "update", {
        userId: socket.user._id,
        username: socket.user.username,
        repositoryId,
        status: "offline"
      });
    });

    // File events from clients
    socket.on("file:edit", (data) => {
      // Broadcast to others in the repo that someone is editing
      const { repositoryId, activeFile } = data;
      socket.to(repositoryId).emit("file:edit", {
        userId: socket.user._id,
        username: socket.user.username,
        activeFile
      });
    });

    socket.on("disconnect", () => {
      console.log(`❌ User disconnected: ${socket.user.username} (${socket.id})`);
    });
  });

  return io;
};

module.exports = initializeSocket;
