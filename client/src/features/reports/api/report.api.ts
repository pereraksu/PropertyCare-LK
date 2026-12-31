import api from "../../../lib/api";

import type {
  FinancialReportQuery,
  FinancialReportResponse,
  OperationalReportResponse,
} from "../types/report.types";


/* ======================================================
   API RESPONSE
====================================================== */

interface ApiResponse<T> {
  success: boolean;

  message: string;

  data: T;
}

const BASE_URL = "/reports";


/* ======================================================
   GET FINANCIAL REPORT
====================================================== */

export async function getFinancialReport(
  params: FinancialReportQuery = {},

  signal?: AbortSignal,
): Promise<FinancialReportResponse> {
  const response = await api.get<
    ApiResponse<FinancialReportResponse>
  >(`${BASE_URL}/financial`, {
    params,

    ...(signal ? { signal } : {}),
  });

  return response.data.data;
}


/* ======================================================
   GET OPERATIONAL REPORT
====================================================== */

export async function getOperationalReport(
  signal?: AbortSignal,
): Promise<OperationalReportResponse> {
  const response = await api.get<
    ApiResponse<OperationalReportResponse>
  >(`${BASE_URL}/operational`, {
    ...(signal ? { signal } : {}),
  });

  return response.data.data;
}