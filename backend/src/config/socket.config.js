const { Server } = require(
  "socket.io"
);

const configureSocket = (
  server
) => {
  const io = new Server(
    server,
    {
      cors: {
        origin: "*",
        methods: [
          "GET",
          "POST",
        ],
      },
    }
  );

  io.on(
    "connection",
    (socket) => {
      console.log(
        `⚡ User connected: ${socket.id}`
      );

      // Join repository room
      socket.on(
        "join-repository",
        (
          repositoryId
        ) => {
          socket.join(
            repositoryId
          );

          console.log(
            `Socket ${socket.id} joined repo ${repositoryId}`
          );
        }
      );

      socket.on(
        "disconnect",
        () => {
          console.log(
            `❌ User disconnected: ${socket.id}`
          );
        }
      );
    }
  );

  return io;
};

module.exports =
  configureSocket;
