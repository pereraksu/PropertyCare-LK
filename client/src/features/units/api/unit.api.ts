
import api from "../../../lib/api";

import type {
  Unit,
  UnitFormData,
  UpdateUnitData,
  UnitQuery,
  UnitListResponse,
} from "../types/unit.types";

// Standard API response

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// GET ALL UNITS

export async function getUnits(
  params: UnitQuery = {},
): Promise<UnitListResponse> {
  const response = await api.get<
    ApiResponse<UnitListResponse>
  >("/units", {
    params,
  });

  return response.data.data;
}

// GET SINGLE UNIT

export async function getUnitById(
  id: string,
): Promise<Unit> {
  const response = await api.get<
    ApiResponse<Unit>
  >(`/units/${id}`);

  return response.data.data;
}

// CREATE UNIT

export async function createUnit(
  data: UnitFormData,
): Promise<Unit> {
  const response = await api.post<
    ApiResponse<Unit>
  >("/units", data);

  return response.data.data;
}

// UPDATE UNIT

export async function updateUnit(
  id: string,
  data: UpdateUnitData,
): Promise<Unit> {
  const response = await api.patch<
    ApiResponse<Unit>
  >(`/units/${id}`, data);

  return response.data.data;
}

// DELETE UNIT

export async function deleteUnit(
  id: string,
): Promise<void> {
  await api.delete(`/units/${id}`);
}
