const app = require("./app");
const connectDB = require("./config/db");
const { port } = require("./config/env");
const http = require("http");
// const { initializeSocket } = require("./config/socket");

const server = http.createServer(app);
// initializeSocket(server);

let runningServer;

const startServer = async () => {
  try {
    // 1. First, connect to database and seed data
    await connectDB();

    // 2. Then, start the HTTP server
    runningServer = server.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

  } catch (error) {
    console.error('------- FATAL STARTUP ERROR -------');
    console.error('Error:', error);
    if (error && error.stack) console.error('Stack:', error.stack);
    console.error('-----------------------------------');
    process.exit(1);
  }
};

// Start the server
startServer();

// Global error handlers
process.on("uncaughtException", (err) => {
  console.error('------- UNCAUGHT EXCEPTION -------');
  console.error('Error:', err);
  if (err && err.stack) console.error('Stack:', err.stack);
  console.error('----------------------------------');
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error('------- UNHANDLED REJECTION -------');
  console.error('Error:', err);
  if (err && err.stack) console.error('Stack:', err.stack);
  console.error('-----------------------------------');

  // Check if this is a non-fatal Cloudinary error (e.g. invalid credentials)
  const errStr = String(err?.message || JSON.stringify(err) || "");
  const isCloudinaryAuthError =
    errStr.includes("Unknown API key") ||
    errStr.includes("Invalid API key") ||
    err?.http_code === 401 ||
    err?.http_code === 403;

  if (isCloudinaryAuthError) {
    console.warn(">> Non-fatal rejection detected (Cloudinary Auth). Keeping server alive.");
    return;
  }

  if (runningServer) {
    runningServer.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});
