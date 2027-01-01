import type { Response } from "express";

import type {
  AuthRequest,
} from "../auth/auth.types.js";

import { ApiResponse } from "../../utils/ApiResponse.js";

import { ApiError } from "../../utils/ApiError.js";

import * as notificationService
  from "./notification.service.js";

import {
  validateNotificationId,
  validateNotificationQuery,
} from "./notification.validation.js";


/* ======================================================
   AUTHENTICATED USER HELPER
====================================================== */

function getAuthenticatedUserId(
  req: AuthRequest,
): string {
  if (!req.user?.userId) {
    throw new ApiError(
      401,
      "Authentication required.",
    );
  }

  return req.user.userId;
}


/* ======================================================
   GET USER NOTIFICATIONS
====================================================== */

export async function getNotifications(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const query =
    validateNotificationQuery(
      req.query,
    );

  const notifications =
    await notificationService.getNotifications(
      userId,
      query,
    );

  ApiResponse.success(
    res,

    200,

    "Notifications retrieved successfully.",

    notifications,
  );
}


/* ======================================================
   GET NOTIFICATION SUMMARY
====================================================== */

export async function getNotificationSummary(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const summary =
    await notificationService.getNotificationSummary(
      userId,
    );

  ApiResponse.success(
    res,

    200,

    "Notification summary retrieved successfully.",

    summary,
  );
}


/* ======================================================
   GET SINGLE NOTIFICATION
====================================================== */

export async function getNotificationById(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const notificationId =
    validateNotificationId(
      req.params.id,
    );

  const notification =
    await notificationService.getNotificationById(
      userId,

      notificationId,
    );

  ApiResponse.success(
    res,

    200,

    "Notification retrieved successfully.",

    notification,
  );
}


/* ======================================================
   MARK NOTIFICATION AS READ
====================================================== */

export async function markNotificationAsRead(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const notificationId =
    validateNotificationId(
      req.params.id,
    );

  const notification =
    await notificationService.markNotificationAsRead(
      userId,

      notificationId,
    );

  ApiResponse.success(
    res,

    200,

    "Notification marked as read.",

    notification,
  );
}


/* ======================================================
   MARK NOTIFICATION AS UNREAD
====================================================== */

export async function markNotificationAsUnread(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const notificationId =
    validateNotificationId(
      req.params.id,
    );

  const notification =
    await notificationService.markNotificationAsUnread(
      userId,

      notificationId,
    );

  ApiResponse.success(
    res,

    200,

    "Notification marked as unread.",

    notification,
  );
}


/* ======================================================
   MARK ALL NOTIFICATIONS AS READ
====================================================== */

export async function markAllNotificationsAsRead(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const result =
    await notificationService.markAllNotificationsAsRead(
      userId,
    );

  ApiResponse.success(
    res,

    200,

    "All notifications marked as read.",

    result,
  );
}


/* ======================================================
   DELETE NOTIFICATION
====================================================== */

export async function deleteNotification(
  req: AuthRequest,

  res: Response,
): Promise<void> {
  const userId =
    getAuthenticatedUserId(req);

  const notificationId =
    validateNotificationId(
      req.params.id,
    );

  await notificationService.deleteNotification(
    userId,

    notificationId,
  );

  ApiResponse.success(
    res,

    200,

    "Notification deleted successfully.",

    {
      id: notificationId,
    },
  );
}