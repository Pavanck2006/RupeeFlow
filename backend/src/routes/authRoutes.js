import express from "express";
import { body, param } from "express-validator";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  logout,
  getMe,
  updateDetails,
  updatePassword,
  forgotPassword,
  validateResetToken,
  resetPassword,
  getAccountStatus,
  getDemoLoginCredentials,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = express.Router();

// Stricter rate limiter for auth routes (login, register, forgot password)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { error: "Too many attempts, please try again after 15 minutes." },
});

// Validation chains
const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

const loginValidation = [
  body("email")
    .optional({ values: "falsy" })
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [
  body("email").trim().isEmail().withMessage("Please provide a valid email"),
];

const resetPasswordValidation = [
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const updatePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
];

const updateDetailsValidation = [
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),
];

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post("/register", authLimiter, registerValidation, validate, register);
router.get("/account", getAccountStatus);
router.get("/demo-credentials", getDemoLoginCredentials);

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post("/login", authLimiter, loginValidation, validate, login);

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
router.post(
  "/forgotpassword",
  authLimiter,
  forgotPasswordValidation,
  validate,
  forgotPassword
);

// @desc    Validate reset token
// @route   GET /api/auth/resetpassword/:resettoken
// @access  Public
router.get(
  "/resetpassword/:resettoken",
  authLimiter,
  [param("resettoken").notEmpty().withMessage("Reset token is required")],
  validate,
  validateResetToken
);

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
router.put(
  "/resetpassword/:resettoken",
  authLimiter,
  [
    param("resettoken").notEmpty().withMessage("Reset token is required"),
    ...resetPasswordValidation,
  ],
  validate,
  resetPassword
);

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post("/logout", protect, logout);

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
router.get("/me", protect, getMe);

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
router.put(
  "/updatedetails",
  protect,
  updateDetailsValidation,
  validate,
  updateDetails
);

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
router.put(
  "/updatepassword",
  protect,
  updatePasswordValidation,
  validate,
  updatePassword
);

export default router;
