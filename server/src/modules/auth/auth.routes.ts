
import { Router } from "express";

import {
  login,
  logout,
  getMe,
  changePassword,
} from "./auth.controller.js";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

const router = Router();

// Public routes
// Public registration disabled. Administrators create accounts through User Management.

router.post("/login", login);

// Protected routes
router.post("/logout", protect, logout);

router.get("/me", protect, getMe);

router.patch(
  "/change-password",
  protect,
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
