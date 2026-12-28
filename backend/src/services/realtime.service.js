class RealtimeService {
  constructor() {
    this.io = null;
  }

  setIO(io) {
    this.io = io;
  }

  emitRepositoryUpdate(repositoryId, eventName, data) {
    if (!this.io) return;
    this.io.to(repositoryId.toString()).emit(`repository:${eventName}`, data);
  }

  emitFileUpdate(repositoryId, action, data) {
    if (!this.io) return;
    // action could be 'create', 'update', 'delete', 'save', 'edit'
    this.io.to(repositoryId.toString()).emit(`file:${action}`, data);
  }

  emitPullRequestUpdate(repositoryId, prId, action, data) {
    if (!this.io) return;
    // action could be 'create', 'update', 'approve', 'merge', 'comment'
    this.io.to(repositoryId.toString()).emit(`pr:${action}`, { prId, ...data });
  }

  emitNotification(userId, data) {
    if (!this.io) return;
    // Typically you'd have a room for the user ID to send personal notifications
    this.io.to(`user:${userId.toString()}`).emit("notification:new", data);
  }

  emitPresenceUpdate(repositoryId, action, data) {
    if (!this.io) return;
    this.io.to(repositoryId.toString()).emit(`presence:${action}`, data);
  }
}

// Exporting as a singleton so it can be used anywhere
module.exports = new RealtimeService();
