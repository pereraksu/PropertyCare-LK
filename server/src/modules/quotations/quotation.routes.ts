
import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createQuotation,
  getQuotations,
  getQuotationById,
  updateQuotation,
  deleteQuotation,
} from "./quotation.controller.js";

const router = Router();

// Require authentication for all quotation routes

router.use(protect);

// GET all quotations
// Admin, Manager, Staff

router.get(
  "/",
  asyncHandler(getQuotations),
);

// GET single quotation
// Admin, Manager, Staff

router.get(
  "/:id",
  asyncHandler(getQuotationById),
);

// CREATE quotation
// Admin, Manager

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createQuotation),
);

// UPDATE quotation
// Admin, Manager

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateQuotation),
);

// DELETE quotation
// Admin only

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteQuotation),
);

export default router;
