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
  createUnit,
  getUnits,
  getUnitById,
  updateUnit,
  deleteUnit,
} from "./unit.controller.js";

const router = Router();

// All unit routes require authentication.

router.use(protect);

// Get all units.

router.get(
  "/",
  asyncHandler(getUnits),
);

// Get a single unit.

router.get(
  "/:id",
  asyncHandler(getUnitById),
);

// Create a unit.

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createUnit),
);

// Update a unit.

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateUnit),
);

// Delete a unit.

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteUnit),
);

export default router;