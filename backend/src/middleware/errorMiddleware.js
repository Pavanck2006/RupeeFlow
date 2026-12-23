import { isProduction } from "../config/runtime.js";

// Error middleware
const errorMiddleware = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      error: "Origin not allowed",
    });
  }

  // Log error for debugging
  console.error(err.stack);

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    const message = "Resource not found";
    error = { success: false, error: message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    const isEmail = field === "email";
    const message = isEmail
      ? "This email is already registered. Please log in."
      : `Duplicate field value entered for ${field || "field"}`;
    error = { success: false, error: message, statusCode: isEmail ? 409 : 400 };
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    error = { success: false, error: messages.join(", "), statusCode: 400 };
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error = { success: false, error: "Invalid token", statusCode: 401 };
  }

  if (err.name === "TokenExpiredError") {
    error = { success: false, error: "Token expired", statusCode: 401 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || "Server Error",
    ...(process.env.NODE_ENV === "development" &&
      !isProduction() && { stack: err.stack }),
  });
};

export default errorMiddleware;
