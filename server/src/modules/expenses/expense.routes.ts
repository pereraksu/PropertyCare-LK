import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
} from "./expense.controller.js";

/* ======================================================
   EXPENSE ROUTER
====================================================== */

const router = Router();

/* ======================================================
   AUTHENTICATION

   All expense routes require authentication.
====================================================== */

router.use(protect);

/* ======================================================
   GET ALL EXPENSES

   Admin, Manager, Staff
====================================================== */

router.get(
  "/",
  asyncHandler(getExpenses),
);

/* ======================================================
   GET SINGLE EXPENSE

   Admin, Manager, Staff
====================================================== */

router.get(
  "/:id",
  asyncHandler(getExpenseById),
);

/* ======================================================
   CREATE EXPENSE

   Admin, Manager
====================================================== */

router.post(
  "/",
  authorize("admin", "manager"),
  asyncHandler(createExpense),
);

/* ======================================================
   UPDATE EXPENSE

   Admin, Manager
====================================================== */

router.patch(
  "/:id",
  authorize("admin", "manager"),
  asyncHandler(updateExpense),
);

/* ======================================================
   DELETE EXPENSE

   Admin only
====================================================== */

router.delete(
  "/:id",
  authorize("admin"),
  asyncHandler(deleteExpense),
);

/* ======================================================
   EXPORT ROUTER
====================================================== */

export default router;