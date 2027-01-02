import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getUsers,
  getUserSummary,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  updateUserStatus,
} from "./user.controller.js";

const router = Router();


/* ======================================================
   AUTHENTICATION AND ADMIN AUTHORIZATION
====================================================== */

router.use(protect);

router.use(authorize("admin"));


/* ======================================================
   GET ALL USERS
====================================================== */

router.get(
  "/",
  asyncHandler(getUsers),
);


/* ======================================================
   GET USER SUMMARY
====================================================== */

router.get(
  "/summary",
  asyncHandler(getUserSummary),
);


/* ======================================================
   GET USER BY ID
====================================================== */

router.get(
  "/:id",
  asyncHandler(getUserById),
);


/* ======================================================
   CREATE USER
====================================================== */

router.post(
  "/",
  asyncHandler(createUser),
);


/* ======================================================
   UPDATE USER DETAILS
====================================================== */

router.patch(
  "/:id",
  asyncHandler(updateUser),
);


/* ======================================================
   UPDATE USER ROLE
====================================================== */

router.patch(
  "/:id/role",
  asyncHandler(updateUserRole),
);


/* ======================================================
   UPDATE USER ACCOUNT STATUS
====================================================== */

router.patch(
  "/:id/status",
  asyncHandler(updateUserStatus),
);

export default router;
