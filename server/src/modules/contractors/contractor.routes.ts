
import { Router } from "express";

import {
  protect,
} from "../../middleware/auth.middleware.js";

import {
  authorize,
} from "../../middleware/role.middleware.js";

import {
  asyncHandler,
} from "../../utils/asyncHandler.js";

import {
  createContractor,
  getContractors,
  getContractorById,
  updateContractor,
  deleteContractor,
} from "./contractor.controller.js";

const router = Router();

// All contractor routes require authentication

router.use(protect);

// Get all contractors

router.get(
  "/",
  asyncHandler(getContractors),
);

// Get contractor by ID

router.get(
  "/:id",
  asyncHandler(getContractorById),
);

// Create contractor
// Admin and Manager only

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createContractor),
);

// Update contractor
// Admin and Manager only

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateContractor),
);

// Delete contractor
// Admin only

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteContractor),
);

export default router;
