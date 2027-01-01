import { Router } from "express";

import { protect } from "../../middleware/auth.middleware.js";

import { authorize } from "../../middleware/role.middleware.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getNotifications,
  getNotificationSummary,
  getNotificationById,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
} from "./notification.controller.js";

const router = Router();


/* ======================================================
   AUTHENTICATION PROTECTION
====================================================== */

router.use(protect);


/* ======================================================
   ROLE-BASED ACCESS CONTROL
====================================================== */

router.use(
  authorize(
    "admin",
    "manager",
    "staff",
  ),
);


/* ======================================================
   GET USER NOTIFICATIONS
====================================================== */

router.get(
  "/",

  asyncHandler(
    getNotifications,
  ),
);


/* ======================================================
   GET NOTIFICATION SUMMARY
====================================================== */

router.get(
  "/summary",

  asyncHandler(
    getNotificationSummary,
  ),
);


/* ======================================================
   MARK ALL NOTIFICATIONS AS READ
====================================================== */

router.patch(
  "/read-all",

  asyncHandler(
    markAllNotificationsAsRead,
  ),
);


/* ======================================================
   GET SINGLE NOTIFICATION
====================================================== */

router.get(
  "/:id",

  asyncHandler(
    getNotificationById,
  ),
);


/* ======================================================
   MARK NOTIFICATION AS READ
====================================================== */

router.patch(
  "/:id/read",

  asyncHandler(
    markNotificationAsRead,
  ),
);


/* ======================================================
   MARK NOTIFICATION AS UNREAD
====================================================== */

router.patch(
  "/:id/unread",

  asyncHandler(
    markNotificationAsUnread,
  ),
);


/* ======================================================
   DELETE NOTIFICATION
====================================================== */

router.delete(
  "/:id",

  asyncHandler(
    deleteNotification,
  ),
);

export default router;