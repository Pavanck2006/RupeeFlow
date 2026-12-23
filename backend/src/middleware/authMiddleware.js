import jwt from "jsonwebtoken";
import User from "../models/User.model.js";

// Protect routes - verify JWT
export const protect = async (req, res, next) => {
  let token;

  // Get token from cookie
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Also support Authorization header (Bearer)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Not authorized to access this route",
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (
      !user ||
      Boolean(decoded.demo) !== Boolean(user.isDemo) ||
      (decoded.demo && process.env.DEMO_LOGIN_ENABLED !== "true")
    ) {
      return res.status(401).json({
        success: false,
        error: "Not authorized to access this route",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: "Not authorized to access this route",
    });
  }
};
