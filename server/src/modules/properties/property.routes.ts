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
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} from "./property.controller.js";

const router = Router();

// All property routes require authentication.
router.use(protect);

// Get all properties.
router.get(
  "/",
  asyncHandler(getProperties),
);

// Get a single property.
router.get(
  "/:id",
  asyncHandler(getPropertyById),
);

// Create a property.
router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createProperty),
);

// Update a property.
router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateProperty),
);

// Delete a property.
router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteProperty),
);

export default router;