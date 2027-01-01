import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getSettings,
  updateProfile,
  updateCompanySettings,
  updateNotificationSettings,
  updateGeneralSettings,
} from "./settings.controller.js";

const router = Router();

/* AUTHENTICATION */

router.use(protect);

/* ALLOWED ACCOUNT ROLES */

router.use(
  authorize(
    "admin",
    "manager",
    "staff",
  ),
);

/* GET PERSONAL SETTINGS */

router.get(
  "/",

  asyncHandler(
    getSettings,
  ),
);

/* UPDATE OWN PROFILE */

router.patch(
  "/profile",

  asyncHandler(
    updateProfile,
  ),
);

/* UPDATE COMPANY SETTINGS - ADMIN ONLY */

router.patch(
  "/company",

  authorize("admin"),

  asyncHandler(
    updateCompanySettings,
  ),
);

/* UPDATE OWN NOTIFICATION PREFERENCES */

router.patch(
  "/notifications",

  asyncHandler(
    updateNotificationSettings,
  ),
);

/* UPDATE OWN GENERAL PREFERENCES */

router.patch(
  "/general",

  asyncHandler(
    updateGeneralSettings,
  ),
);

export default router;
