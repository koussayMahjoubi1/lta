const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const passport = require("passport");
const User = require("../models/User"); // Assuming you have the correct model path
const { jwtSecret, jwtRefreshSecret } = require("../config/env");
const {
  sendEmail,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
} = require("../utils/email");
const { sendSuccessResponse, sendErrorResponse } = require("../utils/response");

// Helper function for token generation
const generateToken = (userId, secret, expiresIn = "7d") => {
  return jwt.sign({ userId }, secret, { expiresIn });
};

// Register a new user
exports.register = async (req, res) => {
  const {
    username,
    email,
    password,
    firstName,
    lastName,
    phoneNumber,
    country,
    city,
    role,
    profilePicture
  } = req.body;

  try {
    // Check if the email or username already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return sendErrorResponse(res, "Email or Username already exists.", 400);
    }

    // Validate password length
    if (!password || password.length < 8) {
      return sendErrorResponse(
        res,
        "Password must be at least 8 characters long.",
        400
      );
    }

    // Create a new user object with all the fields
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      country,
      city,
      role: role || "user",
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");
    user.emailVerificationTokenExpires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

    // Save the user to the database
    await user.save();

    // Generate the verification link
    const verificationLink = `${req.protocol}://${req.get(
      "host"
    )}/api/auth/verify-email/${verificationToken}`;

    // Send the verification email
    await sendEmail(
      user.email,
      "Verify Your Email",
      verificationEmailTemplate(user.username, verificationLink)
    );

    // Send success response
    sendSuccessResponse(
      res,
      { message: "Registration successful. Please verify your email." },
      201
    );
  } catch (error) {
    console.error(error);
    sendErrorResponse(res, "Registration failed.", 500);
  }
};


// Email verification
exports.verifyEmail = async (req, res) => {
  const { token } = req.params;

  try {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return sendErrorResponse(res, "Token is invalid or expired.", 400);
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenExpires = undefined;
    await user.save();

    sendSuccessResponse(res, { message: "Email successfully verified." });
  } catch (error) {
    console.error(error);
    sendErrorResponse(res, "Email verification failed.", 500);
  }
};

// User login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[Login Attempt] Email: ${email}`);

  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return sendErrorResponse(res, "Invalid email or password.", 401);
    }

    if (!user.isVerified) {
      return sendErrorResponse(res, "Please verify your email first.", 403);
    }

    console.log(`[AuthController] Logging in user: ${user.email}`);
    console.log(`[AuthController] Secret: ${jwtSecret}`);
    const accessToken = generateToken(user._id, jwtSecret, "15m");
    const refreshToken = generateToken(user._id, jwtRefreshSecret, "7d");

    user.refreshToken = refreshToken;
    await user.save();

    sendSuccessResponse(res, {
      accessToken,
      refreshToken,
      user: {
        username: user.username,
        email: user.email,
        role: user.role,
        id: user._id,
      },
    });
  } catch (error) {
    console.error(error);
    sendErrorResponse(res, "Login failed.", 500);
  }
};

// Request password reset
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return sendErrorResponse(res, "No user found with this email.", 404);
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
    await user.save({ validateBeforeSave: false });

    const resetLink = `${req.protocol}://${req.get(
      "host"
    )}/api/auth/reset-password/${resetToken}`;
    await sendEmail(
      user.email,
      "Password Reset Request",
      resetPasswordEmailTemplate(user.username, resetLink)
    );

    sendSuccessResponse(res, { message: "Password reset email sent." });
  } catch (error) {
    console.error(error);
    sendErrorResponse(res, "Failed to send password reset email.", 500);
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    if (!password || password.length < 8) {
      return sendErrorResponse(
        res,
        "Password must be at least 8 characters long.",
        400
      );
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return sendErrorResponse(res, "Token is invalid or expired.", 400);
    }

    user.password = password
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    sendSuccessResponse(res, { message: "Password successfully reset." });
  } catch (error) {
    console.error(error);
    sendErrorResponse(res, "Failed to reset password.", 500);
  }
};

// Check uniqueness of username
exports.checkUniqueUsername = async (req, res) => {
  const { username } = req.body;

  try {
    const userByUsername = await User.findOne({ username });
    const isUsernameTaken = !!userByUsername;

    sendSuccessResponse(res, { isUsernameTaken });
  } catch (error) {
    console.error(error); // Log error for debugging
    sendErrorResponse(res, "Error checking username uniqueness.", 500);
  }
};

// Check uniqueness of email
exports.checkUniqueEmail = async (req, res) => {
  const { email } = req.body;

  try {
    const userByEmail = await User.findOne({ email });
    const isEmailTaken = !!userByEmail;

    sendSuccessResponse(res, { isEmailTaken });
  } catch (error) {
    console.error(error); // Log error for debugging
    sendErrorResponse(res, "Error checking email uniqueness.", 500);
  }
};



exports.googleAuthCallback = (req, res, next) => {
  passport.authenticate("google", { session: false }, (err, user) => {
    if (err || !user) {
      return sendErrorResponse(res, "Google authentication failed.", 400);
    }

    const accessToken = generateToken(user._id, jwtSecret, "15m");
    const refreshToken = generateToken(user._id, jwtRefreshSecret, "7d");

    user.refreshToken = refreshToken;
    user.save();

    sendSuccessResponse(res, {
      accessToken,
      refreshToken,
      user: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  })(req, res, next);
};


exports.facebookAuthCallback = (req, res, next) => {
  passport.authenticate("facebook", { session: false }, (err, user) => {
    if (err || !user) {
      return sendErrorResponse(res, "Facebook authentication failed.", 400);
    }

    const accessToken = generateToken(user._id, jwtSecret, "15m");
    const refreshToken = generateToken(user._id, jwtRefreshSecret, "7d");

    user.refreshToken = refreshToken;
    user.save();

    sendSuccessResponse(res, {
      accessToken,
      refreshToken,
      user: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  })(req, res, next);
};
