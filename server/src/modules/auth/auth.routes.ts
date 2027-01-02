import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  login,
  logout,
  getMe,
  changePassword,
} from "./auth.controller.js";

import { protect } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/role.middleware.js";

const router = Router();

// Login rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message:
      "Too many login attempts. Please try again in 15 minutes.",
  },
});

// Password change rate limiting
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message:
      "Too many password change attempts. Please try again in 15 minutes.",
  },
});

// Public routes
// Public registration disabled.

router.post("/login", loginLimiter, login);

// Protected routes

router.post("/logout", protect, logout);

router.get("/me", protect, getMe);

router.patch(
  "/change-password",
  protect,
  passwordLimiter,
  changePassword,
);

// Administrator access test

router.get(
  "/admin-check",
  protect,
  authorize("admin"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Administrator access granted.",
    });
  },
);

export default router;
