import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getDashboardOverview,
} from "./dashboard.controller.js";

const router = Router();

/* ======================================================
   AUTHENTICATION
====================================================== */

router.use(protect);

/* ======================================================
   DASHBOARD OVERVIEW

   Allowed roles:
   Admin, Manager, Staff
====================================================== */

router.get(
  "/overview",

  authorize(
    "admin",
    "manager",
    "staff",
  ),

  asyncHandler(
    getDashboardOverview,
  ),
);

export default router;
