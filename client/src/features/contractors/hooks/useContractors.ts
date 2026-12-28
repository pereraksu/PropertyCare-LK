
import { useRef, useState } from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";

import {
  getContractors,
  createContractor,
  updateContractor,
  deleteContractor,
} from "../api/contractor.api";

import type {
  Contractor,
  ContractorFormData,
  UpdateContractorData,
} from "../types/contractor.types";

// React Query cache key

const CONTRACTORS_QUERY_KEY = [
  "contractors",
] as const;

// Error response type

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

// Update mutation input

interface UpdateContractorVariables {
  id: string;
  data: UpdateContractorData;
}

// Extract readable error message

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
}

// Fetch all contractor pages

async function fetchAllContractors(): Promise<
  Contractor[]
> {
  const firstPage = await getContractors({
    page: 1,
    limit: 100,
  });

  const contractors = [
    ...firstPage.contractors,
  ];

  const totalPages =
    firstPage.pagination.totalPages;

  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {
    const result = await getContractors({
      page,
      limit: 100,
    });

    contractors.push(
      ...result.contractors,
    );
  }

  return contractors;
}

// Main contractors hook

export function useContractors() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [mutationError, setMutationError] =
    useState<string | null>(null);

  // Fetch contractors

  const contractorsQuery = useQuery({
    queryKey: CONTRACTORS_QUERY_KEY,

    queryFn: fetchAllContractors,

    staleTime: 60_000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  // Refresh cached contractor data

  async function invalidateContractors() {
    await queryClient.invalidateQueries({
      queryKey: CONTRACTORS_QUERY_KEY,
    });
  }

  // Create mutation

  const createMutation = useMutation({
    mutationFn: (
      data: ContractorFormData,
    ) => createContractor(data),

    onSuccess: invalidateContractors,
  });

  // Update mutation

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: UpdateContractorVariables) =>
      updateContractor(id, data),

    onSuccess: invalidateContractors,
  });

  // Delete mutation

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      deleteContractor(id),

    onSuccess: invalidateContractors,
  });

  // Combined mutation loading state

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  // Query error

  const queryError =
    contractorsQuery.error
      ? getErrorMessage(
          contractorsQuery.error,
          "Failed to load contractors.",
        )
      : null;

  // Combined error

  const error =
    mutationError || queryError;

  // Clear mutation error

  function clearError(): void {
    setMutationError(null);
  }

  // Manually refresh contractors

  async function fetchContractors(): Promise<void> {
    setMutationError(null);

    await contractorsQuery.refetch();
  }

  // Create contractor

  async function addContractor(
    data: ContractorFormData,
  ): Promise<boolean> {
    if (mutationLock.current || saving) {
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
          "Failed to create contractor.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Update contractor

  async function editContractor(
    id: string,
    data: UpdateContractorData,
  ): Promise<boolean> {
    if (mutationLock.current || saving) {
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
          "Failed to update contractor.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Delete contractor

  async function removeContractor(
    id: string,
  ): Promise<boolean> {
    if (mutationLock.current || saving) {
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
          "Failed to delete contractor.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Public hook interface

  return {
    contractors:
      contractorsQuery.data ?? [],

    loading:
      contractorsQuery.isLoading,

    fetching:
      contractorsQuery.isFetching,

    saving,

    error,

    queryError,

    mutationError,

    clearError,

    fetchContractors,

    addContractor,

    editContractor,

    removeContractor,
  };
}
