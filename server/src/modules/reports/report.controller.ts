import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import { ApiError } from "../../utils/ApiError.js";

import * as reportService from "./report.service.js";

import {
  validateFinancialReportQuery,
} from "./report.validation.js";

/* ======================================================
   GET FINANCIAL REPORT
====================================================== */

export async function getFinancialReport(
  req: Request,
  res: Response,
): Promise<void> {
  const query =
    validateFinancialReportQuery(
      req.query,
    );

  const report =
    await reportService.getFinancialReport(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Financial report generated successfully.",
    report,
  );
}

/* ======================================================
   GET OPERATIONAL REPORT
====================================================== */

export async function getOperationalReport(
  req: Request,
  res: Response,
): Promise<void> {
  if (
    Object.keys(req.query).length > 0
  ) {
    throw new ApiError(
      400,
      "Operational report does not support query parameters.",
    );
  }

  const report =
    await reportService.getOperationalReport();

  ApiResponse.success(
    res,
    200,
    "Operational report generated successfully.",
    report,
  );
}