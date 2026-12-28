const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.token;

    if (!token) {
      return next(new Error("Authentication error: Token missing"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY || "github_clone_secret_key");
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(new Error("Authentication error: User not found"));
    }

    socket.user = user;
    next();
  } catch (error) {
    return next(new Error("Authentication error: Invalid token"));
  }
};

module.exports = socketAuthMiddleware;
