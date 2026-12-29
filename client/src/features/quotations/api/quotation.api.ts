import api from "../../../lib/api";

import type {
  Quotation,
  QuotationFormData,
  UpdateQuotationData,
  QuotationQuery,
  QuotationListResponse,
} from "../types/quotation.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const QUOTATIONS_ENDPOINT = "/quotations";

/* Get All Quotations */

export async function getQuotations(
  params: QuotationQuery = {},
): Promise<QuotationListResponse> {
  const response = await api.get<
    ApiResponse<QuotationListResponse>
  >(QUOTATIONS_ENDPOINT, {
    params,
  });

  return response.data.data;
}

/* Get Single Quotation */

export async function getQuotationById(
  id: string,
): Promise<Quotation> {
  const response = await api.get<
    ApiResponse<Quotation>
  >(`${QUOTATIONS_ENDPOINT}/${id}`);

  return response.data.data;
}

/* Create Quotation */

export async function createQuotation(
  data: QuotationFormData,
): Promise<Quotation> {
  const response = await api.post<
    ApiResponse<Quotation>
  >(QUOTATIONS_ENDPOINT, data);

  return response.data.data;
}

/* Update Quotation */

export async function updateQuotation(
  id: string,
  data: UpdateQuotationData,
): Promise<Quotation> {
  const response = await api.patch<
    ApiResponse<Quotation>
  >(`${QUOTATIONS_ENDPOINT}/${id}`, data);

  return response.data.data;
}

/* Delete Quotation */

export async function deleteQuotation(
  id: string,
): Promise<void> {
  await api.delete(
    `${QUOTATIONS_ENDPOINT}/${id}`,
  );
}