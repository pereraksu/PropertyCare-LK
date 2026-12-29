import { useRef, useState } from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";

import {
  getQuotations,
  createQuotation,
  updateQuotation,
  deleteQuotation,
} from "../api/quotation.api";

import type {
  Quotation,
  QuotationFormData,
  UpdateQuotationData,
} from "../types/quotation.types";

const QUOTATIONS_QUERY_KEY = ["quotations"] as const;

const PAGE_LIMIT = 100;

/* Error Handling */

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isAxiosError<{ message?: string }>(error)) {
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

/* Fetch All Quotations */

async function fetchAllQuotations(): Promise<Quotation[]> {
  const firstPage = await getQuotations({
    page: 1,
    limit: PAGE_LIMIT,
  });

  const quotations = [...firstPage.quotations];

  const totalPages = firstPage.pagination.totalPages;

  for (let page = 2; page <= totalPages; page++) {
    const response = await getQuotations({
      page,
      limit: PAGE_LIMIT,
    });

    quotations.push(...response.quotations);
  }

  return quotations;
}

/* Quotations Hook */

export function useQuotations() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [mutationError, setMutationError] =
    useState<string | null>(null);

  /* GET Quotations */

  const quotationsQuery = useQuery({
    queryKey: QUOTATIONS_QUERY_KEY,
    queryFn: fetchAllQuotations,
    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  /* Refresh Query Cache */

  async function invalidateQuotations() {
    await queryClient.invalidateQueries({
      queryKey: QUOTATIONS_QUERY_KEY,
    });
  }

  /* CREATE Mutation */

  const createMutation = useMutation({
    mutationFn: createQuotation,

    onSuccess: invalidateQuotations,
  });

  /* UPDATE Mutation */

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateQuotationData;
    }) => updateQuotation(id, data),

    onSuccess: invalidateQuotations,
  });

  /* DELETE Mutation */

  const deleteMutation = useMutation({
    mutationFn: deleteQuotation,

    onSuccess: invalidateQuotations,
  });

  /* Combined Loading State */

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  /* Query Error */

  const queryError = quotationsQuery.error
    ? getErrorMessage(
        quotationsQuery.error,
        "Failed to load quotations.",
      )
    : null;

  /* Clear Mutation Error */

  function clearError() {
    setMutationError(null);
  }

  /* Manual Refresh */

  async function fetchQuotations() {
    setMutationError(null);

    await quotationsQuery.refetch();
  }

  /* Add Quotation */

  async function addQuotation(
    data: QuotationFormData,
  ): Promise<boolean> {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;
    setMutationError(null);

    try {
      await createMutation.mutateAsync(data);

      return true;
    } catch (error) {
      setMutationError(
        getErrorMessage(
          error,
          "Failed to create quotation.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  /* Edit Quotation */

  async function editQuotation(
    id: string,
    data: UpdateQuotationData,
  ): Promise<boolean> {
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
          "Failed to update quotation.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  /* Delete Quotation */

  async function removeQuotation(
    id: string,
  ): Promise<boolean> {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;
    setMutationError(null);

    try {
      await deleteMutation.mutateAsync(id);

      return true;
    } catch (error) {
      setMutationError(
        getErrorMessage(
          error,
          "Failed to delete quotation.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  return {
    quotations: quotationsQuery.data ?? [],

    loading: quotationsQuery.isPending,

    fetching: quotationsQuery.isFetching,

    saving,

    error: mutationError ?? queryError,

    queryError,

    mutationError,

    clearError,

    fetchQuotations,

    addQuotation,

    editQuotation,

    removeQuotation,
  };
}