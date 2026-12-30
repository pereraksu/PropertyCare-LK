
import api from "../../../lib/api";

import type {
  WorkOrder,
  WorkOrderFormData,
  UpdateWorkOrderData,
  WorkOrderQuery,
  WorkOrderListResponse,
} from "../types/workOrder.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const BASE_URL = "/work-orders";

// GET ALL WORK ORDERS

export async function getWorkOrders(
  params: WorkOrderQuery = {},
): Promise<WorkOrderListResponse> {
  const response = await api.get<
    ApiResponse<WorkOrderListResponse>
  >(BASE_URL, {
    params,
  });

  return response.data.data;
}

// GET SINGLE WORK ORDER

export async function getWorkOrderById(
  id: string,
): Promise<WorkOrder> {
  const response = await api.get<
    ApiResponse<WorkOrder>
  >(`${BASE_URL}/${id}`);

  return response.data.data;
}

// CREATE WORK ORDER

export async function createWorkOrder(
  data: WorkOrderFormData,
): Promise<WorkOrder> {
  const response = await api.post<
    ApiResponse<WorkOrder>
  >(BASE_URL, data);

  return response.data.data;
}

// UPDATE WORK ORDER

export async function updateWorkOrder(
  id: string,
  data: UpdateWorkOrderData,
): Promise<WorkOrder> {
  const response = await api.patch<
    ApiResponse<WorkOrder>
  >(`${BASE_URL}/${id}`, data);

  return response.data.data;
}

// DELETE WORK ORDER

export async function deleteWorkOrder(
  id: string,
): Promise<void> {
  await api.delete(`${BASE_URL}/${id}`);
}
