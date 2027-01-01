import type { Response } from "express";

import type {
  AuthRequest,
} from "../auth/auth.types.js";

import { ApiError } from "../../utils/ApiError.js";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as settingsService
  from "./settings.service.js";

import {
  validateUpdateProfile,
  validateCompanySettings,
  validateNotificationSettings,
  validateGeneralSettings,
} from "./settings.validation.js";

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
   GET SETTINGS
====================================================== */

export async function getSettings(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const userId =
    getAuthenticatedUserId(req);

  const settings =
    await settingsService.getSettings(
      userId,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "Settings retrieved successfully.",
    settings,
  );
}

/* ======================================================
   UPDATE PROFILE
====================================================== */

export async function updateProfile(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const userId =
    getAuthenticatedUserId(req);

  const data =
    validateUpdateProfile(req.body);

  const settings =
    await settingsService.updateProfile(
      userId,
      data,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "Profile updated successfully.",
    settings,
  );
}

/* ======================================================
   UPDATE COMPANY SETTINGS
====================================================== */

export async function updateCompanySettings(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const userId =
    getAuthenticatedUserId(req);

  if (req.user?.role !== "admin") {
    throw new ApiError(
      403,
      "Only administrators can update company settings.",
    );
  }

  const data =
    validateCompanySettings(req.body);

  const settings =
    await settingsService.updateCompanySettings(
      userId,
      data,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "Company settings updated successfully.",
    settings,
  );
}

/* ======================================================
   UPDATE NOTIFICATION PREFERENCES
====================================================== */

export async function updateNotificationSettings(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const userId =
    getAuthenticatedUserId(req);

  const data =
    validateNotificationSettings(req.body);

  const settings =
    await settingsService.updateNotificationSettings(
      userId,
      data,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "Notification preferences updated successfully.",
    settings,
  );
}

/* ======================================================
   UPDATE GENERAL PREFERENCES
====================================================== */

export async function updateGeneralSettings(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const userId =
    getAuthenticatedUserId(req);

  const data =
    validateGeneralSettings(req.body);

  const settings =
    await settingsService.updateGeneralSettings(
      userId,
      data,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "General preferences updated successfully.",
    settings,
  );
}
