import { useRef, useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";

import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api/expense.api";

import type {
  ExpenseApiRecord,
  CreateExpenseInput,
  UpdateExpenseInput,
} from "../types/expense.types";

// QUERY CONFIGURATION

const EXPENSES_QUERY_KEY = [
  "expenses",
] as const;

const PAGE_LIMIT = 100;

// ERROR MESSAGE HANDLER

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (
    isAxiosError<{ message?: string }>(
      error,
    )
  ) {
    return (
      error.response?.data?.message ||
      error.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

// FETCH ALL EXPENSES

async function fetchAllExpenses(): Promise<
  ExpenseApiRecord[]
> {
  const firstPage = await getExpenses({
    page: 1,
    limit: PAGE_LIMIT,
  });

  const expenses = [
    ...firstPage.expenses,
  ];

  const totalPages =
    firstPage.pagination.totalPages;

  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {
    const result = await getExpenses({
      page,
      limit: PAGE_LIMIT,
    });

    expenses.push(
      ...result.expenses,
    );
  }

  return expenses;
}

// UPDATE MUTATION INPUT

interface UpdateExpenseVariables {
  id: string;
  data: UpdateExpenseInput;
}

// CUSTOM HOOK

export function useExpenses() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [
    mutationError,
    setMutationError,
  ] = useState<string | null>(null);

  // GET EXPENSES

  const expensesQuery = useQuery({
    queryKey: EXPENSES_QUERY_KEY,

    queryFn: fetchAllExpenses,

    staleTime: 60_000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  // INVALIDATE EXPENSE CACHE

  const invalidateExpenses =
    async (): Promise<void> => {
      await queryClient.invalidateQueries({
        queryKey: EXPENSES_QUERY_KEY,
      });
    };

  // CREATE MUTATION

  const createMutation = useMutation({
    mutationFn: (
      data: CreateExpenseInput,
    ) => createExpense(data),

    onSuccess: invalidateExpenses,
  });

  // UPDATE MUTATION

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: UpdateExpenseVariables) =>
      updateExpense(id, data),

    onSuccess: invalidateExpenses,
  });

  // DELETE MUTATION

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      deleteExpense(id),

    onSuccess: invalidateExpenses,
  });

  // CLEAR MUTATION ERROR

  const clearError = (): void => {
    setMutationError(null);
  };

  // MANUAL REFRESH

  const fetchExpenses =
    async (): Promise<void> => {
      setMutationError(null);

      await expensesQuery.refetch();
    };

  // ADD EXPENSE

  const addExpense = async (
    data: CreateExpenseInput,
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    setMutationError(null);

    try {
      await createMutation.mutateAsync(
        data,
      );

      return true;
    } catch (error) {
      setMutationError(
        getErrorMessage(
          error,
          "Failed to create expense.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // EDIT EXPENSE

  const editExpense = async (
    id: string,
    data: UpdateExpenseInput,
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    setMutationError(null);

    try {
      await updateMutation.mutateAsync({
        id,
        data,
      });

      return true;
    } catch (error) {
      setMutationError(
        getErrorMessage(
          error,
          "Failed to update expense.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // REMOVE EXPENSE

  const removeExpense = async (
    id: string,
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    setMutationError(null);

    try {
      await deleteMutation.mutateAsync(
        id,
      );

      return true;
    } catch (error) {
      setMutationError(
        getErrorMessage(
          error,
          "Failed to delete expense.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // DERIVED STATES

  const expenses =
    expensesQuery.data ?? [];

  const loading =
    expensesQuery.isLoading;

  const fetching =
    expensesQuery.isFetching;

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const queryError =
    expensesQuery.error
      ? getErrorMessage(
          expensesQuery.error,
          "Failed to load expenses.",
        )
      : null;

  const error =
    mutationError ?? queryError;

  // PUBLIC HOOK INTERFACE

  return {
    expenses,

    loading,
    fetching,
    saving,

    error,
    queryError,
    mutationError,

    clearError,
    fetchExpenses,

    addExpense,
    editExpense,
    removeExpense,
  };
}