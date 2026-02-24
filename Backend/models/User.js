const mongoose = require('mongoose');
const bcrypt = require("bcryptjs");
const { ROLES } = require("../utils/constants"); // Import roles from constants
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
  },
  country: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: true,
  },
  role: {
    type: String,
    enum: Object.values(ROLES),
    default: ROLES.USER,
  },
  profilePicture: {
    type: String,
  },
  followers: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      }
    ],
    default: []
  },
  following: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      }
    ],
    default: []
  },
  resetPasswordToken: {
    type: String,
  },
  resetPasswordExpires: {
    type: Date,
  },
  emailVerificationTokenExpires: {
    type: Date,
  },
  emailVerificationToken: {
    type: String,
  },
  twoFactorCode: {
    type: String,
  },
  twoFactorExpires: {
    type: Date,
  },
  loginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: {
    type: Date,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  facebookId: {
    type: String,
    unique: true,
    sparse: true,
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name (combines firstName and lastName)
userSchema.virtual('name').get(function() {
  return `${this.firstName} ${this.lastName}`.trim();
});

// Virtual for display name (for backwards compatibility)
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`.trim();
});

// Fixed virtuals with proper null checks
userSchema.virtual("followersCount").get(function () {
  return this.followers && Array.isArray(this.followers) ? this.followers.length : 0;
});

userSchema.virtual("followingCount").get(function () {
  return this.following && Array.isArray(this.following) ? this.following.length : 0;
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Normalize email before saving
userSchema.pre("save", function (next) {
  this.email = this.email.toLowerCase().trim();
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate and set reset password token
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // Token valid for 10 minutes
  return resetToken;
};

// Check if reset password token has expired
userSchema.methods.isPasswordResetTokenValid = function () {
  return Date.now() < this.resetPasswordExpires;
};

// Generate Two-Factor Auth Code
userSchema.methods.createTwoFactorCode = function () {
  const twoFactorCode = crypto.randomBytes(3).toString("hex");
  this.twoFactorCode = crypto
    .createHash("sha256")
    .update(twoFactorCode)
    .digest("hex");
  this.twoFactorExpires = Date.now() + 5 * 60 * 1000; // Code valid for 5 minutes
  return twoFactorCode;
};

// Check Two-Factor Auth Code
userSchema.methods.verifyTwoFactorCode = function (code) {
  const hashedCode = crypto.createHash("sha256").update(code).digest("hex");
  return (
    hashedCode === this.twoFactorCode && Date.now() < this.twoFactorExpires
  );
};

// Check if account is locked
userSchema.methods.isLocked = function () {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Increment login attempts and lock the account if necessary
userSchema.methods.incrementLoginAttempts = function () {
  const LOCK_TIME = 2 * 60 * 60 * 1000; // 2 hours
  if (this.lockUntil && this.lockUntil < Date.now()) {
    // Reset login attempts if lock has expired
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = { lockUntil: Date.now() + LOCK_TIME };
  }

  return this.updateOne(updates);
};

// Soft delete the user
userSchema.methods.softDelete = function () {
  this.deletedAt = Date.now();
  return this.save();
};

const User = mongoose.model('User', userSchema);
module.exports = User;