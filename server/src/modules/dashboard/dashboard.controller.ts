import type { Response } from "express";

import type {
  AuthRequest,
} from "../auth/auth.types.js";

import { ApiResponse } from "../../utils/ApiResponse.js";

import { ApiError } from "../../utils/ApiError.js";

import * as dashboardService from "./dashboard.service.js";

/* ======================================================
   GET DASHBOARD OVERVIEW
====================================================== */

export async function getDashboardOverview(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  if (!req.user) {
    throw new ApiError(
      401,
      "Authentication required.",
    );
  }

  if (Object.keys(req.query).length > 0) {
    throw new ApiError(
      400,
      "Dashboard overview does not support query parameters.",
    );
  }

  const dashboard =
    await dashboardService.getDashboardOverview(
      req.user.userId,
      req.user.role,
    );

  res.setHeader(
    "Cache-Control",
    "private, no-store",
  );

  ApiResponse.success(
    res,
    200,
    "Dashboard overview retrieved successfully.",
    dashboard,
  );
}
