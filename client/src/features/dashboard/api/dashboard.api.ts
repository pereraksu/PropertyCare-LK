import api from "../../../lib/api";
import type { DashboardOverviewResponse } from "../types/dashboard.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getDashboardOverview(
  signal?: AbortSignal,
): Promise<DashboardOverviewResponse> {
  const response = await api.get<ApiResponse<DashboardOverviewResponse>>(
    "/dashboard/overview",
    signal ? { signal } : {},
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Could not load dashboard.");
  }

  return response.data.data;
}
