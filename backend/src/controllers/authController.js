import asyncHandler from "express-async-handler";
import crypto from "crypto";
import User from "../models/User.model.js";
import { sendPasswordResetEmail } from "../services/emailService.js";
import {
  getDemoCredentials,
  isDemoLoginEnabled,
} from "../services/demoAuthService.js";
import {
  DEFAULT_FRONTEND_ORIGIN,
  isProduction,
} from "../config/runtime.js";

export const getAccountStatus = asyncHandler(async (req, res) => {
  const accountId = req.query.accountId;
  let user = null;

  if (accountId) {
    user = await User.findById(accountId);
  }
  if (!user) {
    const users = await User.find({}).select("_id name").limit(2);
    user = users.length === 1 ? users[0] : null;
  }
  const accountCount = await User.countDocuments({});

  res.status(200).json({
    success: true,
    exists: accountCount > 0,
    name: user?.name || null,
    accountId: user?._id?.toString() || null,
  });
});

export const getDemoLoginCredentials = asyncHandler(async (req, res) => {
  const credentials = getDemoCredentials();
  res.status(200).json({
    success: true,
    data: credentials
      ? { enabled: true, email: credentials.email, password: credentials.password }
      : { enabled: false },
  });
});

// Generate token and set cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  const cookieExpireDays = Number(process.env.COOKIE_EXPIRE) || 7;

  const options = {
    expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? "none" : "lax",
    path: "/",
  };

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
    user: user.toJSON(),
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      error: "Name, email, and password are required.",
    });
  }
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: "Password must be at least 6 characters.",
    });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      error: "Passwords do not match.",
    });
  }

  // Create user (password will be hashed by the Mongoose pre-save hook)
  try {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "An account already exists. Please log in.",
      });
    }
    throw err;
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
  const { password } = req.body;
  const email = req.body.email?.trim().toLowerCase();

  if (!password) {
    return res.status(400).json({
      success: false,
      error: "Please enter your password.",
    });
  }

  if (email) {
    const user = await User.findOne({ email }).select("+password");
    if (
      !user ||
      (user.isDemo && !isDemoLoginEnabled()) ||
      !(await user.matchPassword(password))
    ) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password.",
      });
    }
    return sendTokenResponse(user, 200, res);
  }

  const users = await User.find({ isDemo: { $ne: true } }).select("+password");
  if (users.length === 0) {
    return res.status(404).json({
      success: false,
      error: "No account exists. Please create an account.",
    });
  }

  const matches = [];
  for (const candidate of users) {
    if (await candidate.matchPassword(password)) {
      matches.push(candidate);
    }
  }

  if (matches.length === 0) {
    return res.status(401).json({
      success: false,
      error: "Incorrect password. Please try again.",
    });
  }

  if (matches.length > 1) {
    return res.status(409).json({
      success: false,
      error: "Multiple accounts use this password. Please use a unique password.",
    });
  }

  const user = matches[0];

  sendTokenResponse(user, 200, res);
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? "none" : "lax",
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "Logged out",
  });
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user: user.toJSON(),
  });
});

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
export const updateDetails = asyncHandler(async (req, res) => {
  if (
    req.user.isDemo &&
    req.body.email &&
    req.body.email.trim().toLowerCase() !== req.user.email
  ) {
    return res.status(403).json({
      success: false,
      error: "The demo account email cannot be changed.",
    });
  }

  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    currency: req.body.currency,
    theme: req.body.theme,
    dateFormat: req.body.dateFormat,
  };

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(
    (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
  );

  // Normalize email if provided and prevent duplicates
  if (fieldsToUpdate.email) {
    fieldsToUpdate.email = fieldsToUpdate.email.toLowerCase().trim();
    const existingUser = await User.findOne({
      email: fieldsToUpdate.email,
      _id: { $ne: req.user.id },
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "This email is already registered. Please log in.",
      });
    }
  }

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    user: user.toJSON(),
  });
});

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
export const updatePassword = asyncHandler(async (req, res, next) => {
  if (req.user.isDemo) {
    return res.status(403).json({
      success: false,
      error: "The demo account password cannot be changed.",
    });
  }

  const user = await User.findById(req.user.id).select("+password");

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return res.status(401).json({
      success: false,
      error: "Current password is incorrect",
    });
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Forgot password - send reset email
// @route   POST /api/auth/forgotpassword
// @access  Public
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: "Please provide an email address",
    });
  }

  // Normalize email
  const normalizedEmail = email.toLowerCase().trim();

  // Find user - always return generic response to prevent email enumeration
  const user = await User.findOne({ email: normalizedEmail });

  if (user) {
    if (user.isDemo) {
      return res.status(403).json({
        success: false,
        error: "Password reset is unavailable for the demo account.",
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing (only hash stored, never plaintext)
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set token and expiry (15 minutes)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    // Build reset URL
    const frontendUrl = (
      process.env.FRONTEND_URL?.split(",")[0].trim() ||
      (isProduction() ? DEFAULT_FRONTEND_ORIGIN : "http://localhost:5173")
    ).replace(/\/+$/, "");
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    try {
      await sendPasswordResetEmail(normalizedEmail, resetUrl);

      res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, a password reset link has been sent.",
      });
    } catch (err) {
      // Reset token fields if email fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        error: "Email could not be sent. Please try again later.",
      });
    }
  } else {
    // Generic response - don't reveal whether email exists
    res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been sent.",
    });
  }
});

// @desc    Validate password reset token
// @route   GET /api/auth/resetpassword/:resettoken
// @access  Public
export const validateResetToken = asyncHandler(async (req, res) => {
  const { resettoken } = req.params;

  const hashedToken = crypto
    .createHash("sha256")
    .update(resettoken)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      error: "Invalid or expired reset token",
    });
  }

  res.status(200).json({
    success: true,
    message: "Reset token is valid",
  });
});

// @desc    Reset password with token
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
export const resetPassword = asyncHandler(async (req, res, next) => {
  const { resettoken } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({
      success: false,
      error: "Please provide a new password",
    });
  }

  // Hash the token to compare with stored hash
  const hashedToken = crypto
    .createHash("sha256")
    .update(resettoken)
    .digest("hex");

  // Find user with valid token and unexpired
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select("+password");

  if (!user) {
    return res.status(400).json({
      success: false,
      error: "Invalid or expired reset token",
    });
  }

  if (user.isDemo) {
    return res.status(403).json({
      success: false,
      error: "Password reset is unavailable for the demo account.",
    });
  }

  // Set new password (will be hashed by Mongoose pre-save hook)
  user.password = password;

  // Invalidate the reset token (single-use)
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successful. You can now log in.",
  });
});
