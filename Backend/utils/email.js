const nodemailer = require('nodemailer');
const {
  smtpFromName,
  smtpHost,
  smtpPort,
  smtpSecure,
  smtpUser,
  smtpPassword,
  smtpService
} = require('../config/config');

// Email Transporter
const transporter = nodemailer.createTransport({
  service: smtpService,
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: smtpUser,
    pass: smtpPassword
  }
});

exports.sendEmail = async (to, subject, html) => {
  if (process.env.NODE_ENV === 'test') {
    console.log(`[TEST] Email to ${to}: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: smtpFromName,
      to,
      subject,
      html
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error(`Error sending email to ${to}:`, error);
  }
};

exports.verificationEmailTemplate = (username, verificationLink) => {
  return `
    <h1>Welcome to NEMMALA FX, ${username}!</h1>
    <p>Click the link below to verify your email address:</p>
    <a href="${verificationLink}">Verify Email</a>
    <p>If you didn't create an account, please ignore this email.</p>
  `;
};

exports.resetPasswordEmailTemplate = (username, resetLink) => {
  return `
    <h1>Hello, ${username}</h1>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>If you didn't request a reset, please ignore this email.</p>
  `;
};
