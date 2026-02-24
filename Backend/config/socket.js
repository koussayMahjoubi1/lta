// const socketIo = require("socket.io");

// let io;

// const initializeSocket = (server) => {
//   io = socketIo(server);

//   io.on("connection", (socket) => {
//     console.log("New client connected");

//     // Handle incoming messages
//     socket.on("sendMessage", (message) => {
//       io.to(message.receiver).emit("receiveMessage", message);
//     });

//     // Handle incoming notifications
//     socket.on("sendNotification", (notification) => {
//       io.to(notification.receiver).emit("receiveNotification", notification);
//     });

//     socket.on("disconnect", () => {
//       console.log("Client disconnected");
//     });
//   });
// };

// // Create a function to get the io instance
// const getIo = () => {
//   if (!io) {
//     throw new Error("Socket.io is not initialized");
//   }
//   return io;
// };

// module.exports = {
//   initializeSocket,
//   getIo,
// };
