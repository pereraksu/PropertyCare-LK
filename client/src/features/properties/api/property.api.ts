import api from "../../../lib/api";

import type {
  Property,
  PropertyFormData,
  PropertyType,
  PropertyStatus,
} from "../types/property.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PropertyPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PropertyListResponse {
  properties: Property[];
  pagination: PropertyPagination;
}

export interface PropertyQuery {
  search?: string;
  type?: PropertyType;
  status?: PropertyStatus;
  page?: number;
  limit?: number;
}

// Get all properties
export async function getProperties(
  params: PropertyQuery = {}
): Promise<PropertyListResponse> {
  const response = await api.get<
    ApiResponse<PropertyListResponse>
  >("/properties", {
    params,
  });

  return response.data.data;
}

// Get single property
export async function getPropertyById(
  id: string
): Promise<Property> {
  const response = await api.get<ApiResponse<Property>>(
    `/properties/${id}`
  );

  return response.data.data;
}

// Create property
export async function createProperty(
  data: PropertyFormData
): Promise<Property> {
  const response = await api.post<ApiResponse<Property>>(
    "/properties",
    data
  );

  return response.data.data;
}

// Update property
export async function updateProperty(
  id: string,
  data: Partial<PropertyFormData>
): Promise<Property> {
  const response = await api.patch<ApiResponse<Property>>(
    `/properties/${id}`,
    data
  );

  return response.data.data;
}

// Delete property
export async function deleteProperty(
  id: string
): Promise<void> {
  await api.delete(`/properties/${id}`);
}