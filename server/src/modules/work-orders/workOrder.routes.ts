
import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  deleteWorkOrder,
} from "./workOrder.controller.js";

const router = Router();

// All work order routes require authentication.

router.use(protect);

// GET ALL WORK ORDERS
// Admin, Manager, Staff

router.get(
  "/",
  asyncHandler(getWorkOrders),
);

// GET SINGLE WORK ORDER
// Admin, Manager, Staff

router.get(
  "/:id",
  asyncHandler(getWorkOrderById),
);

// CREATE WORK ORDER
// Admin, Manager

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createWorkOrder),
);

// UPDATE WORK ORDER
// Admin, Manager

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateWorkOrder),
);

// DELETE WORK ORDER
// Admin only

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteWorkOrder),
);

export default router;
