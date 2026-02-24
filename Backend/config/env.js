const path = require('path');
require("dotenv").config({ path: path.join(__dirname, '../.env') });

module.exports = {
  port: process.env.PORT || 3000,
  dbUri: process.env.MONGO_URI || "mongodb://localhost:27017/myapp",
  useMemoryDb: process.env.USE_MEMORY_DB === "true",
  jwtSecret: process.env.JWT_SECRET || "your_jwt_secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "your_jwt_refresh_secret",

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  nodeEnv: process.env.NODE_ENV || "development",
  emailJwtSecret: process.env.EMAIL_JWT_SECRET || "your_email_jwt_secret",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000/api/auth/",
  // SMTP settings for sending email
  smtpHost: process.env.EMAIL_HOST || "smtp.gmail.com",
  smtpPort: process.env.EMAIL_PORT || 587,
  smtpUser: process.env.EMAIL_USERNAME || "your_smtp_user",
  smtpPassword: process.env.EMAIL_PASSWORD || "your_smtp_password",
  smtpSecure: process.env.EMAIL_SECURE || false,
  smtpFromName: process.env.EMAIL_FROM || "Your Name",
  smtpService: process.env.EMAIL_SERVICE || "Gmail",
  // Cloudinary settings for uploads
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApikey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  // 0Auth settings for facebook and google
  googleClientID: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  facebookAppID: process.env.FACEBOOK_APP_ID,
  facebookAppSecret: process.env.FACEBOOK_APP_SECRET

};
