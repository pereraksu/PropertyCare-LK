import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getFinancialReport,
  getOperationalReport,
} from "./report.controller.js";

const router = Router();

/* ======================================================
   AUTHENTICATION PROTECTION
====================================================== */

router.use(protect);

/* ======================================================
   GET FINANCIAL REPORT
   Allowed Roles: Admin, Manager
====================================================== */

router.get(
  "/financial",

  authorize(
    "admin",
    "manager",
  ),

  asyncHandler(
    getFinancialReport,
  ),
);

/* ======================================================
   GET OPERATIONAL REPORT
   Allowed Roles: Admin, Manager, Staff
====================================================== */

router.get(
  "/operational",

  authorize(
    "admin",
    "manager",
    "staff",
  ),

  asyncHandler(
    getOperationalReport,
  ),
);

export default router;