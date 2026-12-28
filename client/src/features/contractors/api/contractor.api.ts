
import api from "../../../lib/api";

import type {
  Contractor,
  ContractorFormData,
  ContractorListResponse,
  ContractorQuery,
  UpdateContractorData,
} from "../types/contractor.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const CONTRACTORS_ENDPOINT = "/contractors";

// GET all contractors

export async function getContractors(
  params: ContractorQuery = {},
): Promise<ContractorListResponse> {
  const response = await api.get<
    ApiResponse<ContractorListResponse>
  >(CONTRACTORS_ENDPOINT, {
    params,
  });

  return response.data.data;
}

// GET contractor by ID

export async function getContractorById(
  id: string,
): Promise<Contractor> {
  const response = await api.get<
    ApiResponse<Contractor>
  >(`${CONTRACTORS_ENDPOINT}/${id}`);

  return response.data.data;
}

// POST create contractor

export async function createContractor(
  data: ContractorFormData,
): Promise<Contractor> {
  const response = await api.post<
    ApiResponse<Contractor>
  >(CONTRACTORS_ENDPOINT, data);

  return response.data.data;
}

// PATCH update contractor

export async function updateContractor(
  id: string,
  data: UpdateContractorData,
): Promise<Contractor> {
  const response = await api.patch<
    ApiResponse<Contractor>
  >(`${CONTRACTORS_ENDPOINT}/${id}`, data);

  return response.data.data;
}

// DELETE contractor

export async function deleteContractor(
  id: string,
): Promise<void> {
  await api.delete(
    `${CONTRACTORS_ENDPOINT}/${id}`,
  );
}
