import { useRef, useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import axios from "axios";

import {
  getMaintenanceRequests,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from "../api/maintenance.api";

import type {
  MaintenanceRequest,
  MaintenanceFormData,
  UpdateMaintenanceData,
} from "../types/maintenance.types";

// Query cache key

export const MAINTENANCE_QUERY_KEY = [
  "maintenance",
] as const;

// Error handling

function getErrorMessage(
  error: unknown,
): string {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message;

    if (
      typeof message === "string" &&
      message.trim()
    ) {
      return message;
    }

    return (
      error.message ||
      "Something went wrong."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

// Fetch all maintenance request pages

async function fetchAllMaintenanceRequests(): Promise<
  MaintenanceRequest[]
> {
  const firstPage =
    await getMaintenanceRequests({
      page: 1,
      limit: 10,
    });

  const allRequests = [
    ...firstPage.requests,
  ];

  for (
    let page = 2;
    page <= firstPage.pagination.totalPages;
    page++
  ) {
    const result =
      await getMaintenanceRequests({
        page,
        limit: 10,
      });

    allRequests.push(
      ...result.requests,
    );
  }

  return allRequests;
}

// Main Maintenance Hook

export function useMaintenance() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [
    mutationError,
    setMutationError,
  ] = useState<string | null>(null);

  // GET maintenance requests

  const maintenanceQuery = useQuery({
    queryKey: MAINTENANCE_QUERY_KEY,

    queryFn: fetchAllMaintenanceRequests,

    staleTime: 60 * 1000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  // Refresh maintenance cache

  async function refreshMaintenance(): Promise<void> {
    await queryClient.invalidateQueries({
      queryKey: MAINTENANCE_QUERY_KEY,
    });
  }

  // POST maintenance request

  const createMutation = useMutation({
    mutationFn: createMaintenance,

    onSuccess: refreshMaintenance,
  });

  // PATCH maintenance request

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateMaintenanceData;
    }) => updateMaintenance(id, data),

    onSuccess: refreshMaintenance,
  });

  // DELETE maintenance request

  const deleteMutation = useMutation({
    mutationFn: deleteMaintenance,

    onSuccess: refreshMaintenance,
  });

  // Saving state

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  // Clear previous mutation errors

  function clearError(): void {
    setMutationError(null);
  }

  // Reload maintenance requests

  async function fetchMaintenance(): Promise<void> {
    setMutationError(null);

    await maintenanceQuery.refetch();
  }

  // Add maintenance request

  async function addMaintenance(
    data: MaintenanceFormData,
  ): Promise<boolean> {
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
        getErrorMessage(error),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Edit maintenance request

  async function editMaintenance(
    id: string,
    data: UpdateMaintenanceData,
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
        getErrorMessage(error),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Remove maintenance request

  async function removeMaintenance(
    id: string,
  ): Promise<boolean> {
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
        getErrorMessage(error),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  }

  // Query error

  const queryError = maintenanceQuery.error
    ? getErrorMessage(maintenanceQuery.error)
    : null;

  // Combined error

  const error =
    mutationError || queryError;

  return {
    requests: maintenanceQuery.data ?? [],

    loading: maintenanceQuery.isPending,

    fetching: maintenanceQuery.isFetching,

    saving,

    error,

    queryError,

    mutationError,

    clearError,

    fetchMaintenance,

    addMaintenance,

    editMaintenance,

    removeMaintenance,
  };
}