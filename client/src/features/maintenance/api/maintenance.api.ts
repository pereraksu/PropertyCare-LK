import api from "../../../lib/api";

import type {
  MaintenanceRequest,
  MaintenanceFormData,
  UpdateMaintenanceData,
  MaintenanceQuery,
  MaintenanceListResponse,
} from "../types/maintenance.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// GET all maintenance requests
export async function getMaintenanceRequests(
  params: MaintenanceQuery = {},
): Promise<MaintenanceListResponse> {
  const response = await api.get<
    ApiResponse<MaintenanceListResponse>
  >("/maintenance", {
    params,
  });

  return response.data.data;
}

// GET single maintenance request
export async function getMaintenanceById(
  id: string,
): Promise<MaintenanceRequest> {
  const response = await api.get<
    ApiResponse<MaintenanceRequest>
  >(`/maintenance/${id}`);

  return response.data.data;
}

// POST maintenance request
export async function createMaintenance(
  data: MaintenanceFormData,
): Promise<MaintenanceRequest> {
  const response = await api.post<
    ApiResponse<MaintenanceRequest>
  >("/maintenance", data);

  return response.data.data;
}

// PATCH maintenance request
export async function updateMaintenance(
  id: string,
  data: UpdateMaintenanceData,
): Promise<MaintenanceRequest> {
  const response = await api.patch<
    ApiResponse<MaintenanceRequest>
  >(`/maintenance/${id}`, data);

  return response.data.data;
}

// DELETE maintenance request
export async function deleteMaintenance(
  id: string,
): Promise<void> {
  await api.delete(`/maintenance/${id}`);
}