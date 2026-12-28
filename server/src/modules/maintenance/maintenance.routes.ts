
import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createMaintenance,
  getMaintenanceRequests,
  getMaintenanceById,
  updateMaintenance,
  deleteMaintenance,
} from "./maintenance.controller.js";

const router = Router();

// All maintenance routes require authentication

router.use(protect);

// GET ALL MAINTENANCE REQUESTS

router.get(
  "/",
  asyncHandler(getMaintenanceRequests),
);

// GET MAINTENANCE REQUEST BY ID

router.get(
  "/:id",
  asyncHandler(getMaintenanceById),
);

// CREATE MAINTENANCE REQUEST

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createMaintenance),
);

// UPDATE MAINTENANCE REQUEST

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateMaintenance),
);

// DELETE MAINTENANCE REQUEST

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteMaintenance),
);

export default router;
