import api from "../../../lib/api";

import type {
  ExpenseApiRecord,
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseQuery,
  ExpenseListResponse,
} from "../types/expense.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const BASE_URL = "/expenses";

// GET ALL EXPENSES

export async function getExpenses(
  params: ExpenseQuery = {},
): Promise<ExpenseListResponse> {
  const response = await api.get<
    ApiResponse<ExpenseListResponse>
  >(BASE_URL, {
    params,
  });

  return response.data.data;
}

// GET SINGLE EXPENSE

export async function getExpenseById(
  id: string,
): Promise<ExpenseApiRecord> {
  const response = await api.get<
    ApiResponse<ExpenseApiRecord>
  >(`${BASE_URL}/${id}`);

  return response.data.data;
}

// CREATE EXPENSE

export async function createExpense(
  data: CreateExpenseInput,
): Promise<ExpenseApiRecord> {
  const response = await api.post<
    ApiResponse<ExpenseApiRecord>
  >(BASE_URL, data);

  return response.data.data;
}

// UPDATE EXPENSE

export async function updateExpense(
  id: string,
  data: UpdateExpenseInput,
): Promise<ExpenseApiRecord> {
  const response = await api.patch<
    ApiResponse<ExpenseApiRecord>
  >(`${BASE_URL}/${id}`, data);

  return response.data.data;
}

// DELETE EXPENSE

export async function deleteExpense(
  id: string,
): Promise<void> {
  await api.delete(`${BASE_URL}/${id}`);
}