
import { useRef, useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";

import {
  getWorkOrders,
  createWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
} from "../api/workOrder.api";

import type {
  WorkOrder,
  WorkOrderFormData,
  UpdateWorkOrderData,
} from "../types/workOrder.types";

// QUERY CONFIGURATION

const WORK_ORDERS_QUERY_KEY = [
  "work-orders",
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

// FETCH ALL WORK ORDERS

async function fetchAllWorkOrders(): Promise<
  WorkOrder[]
> {
  const firstPage = await getWorkOrders({
    page: 1,
    limit: PAGE_LIMIT,
  });

  const workOrders = [
    ...firstPage.workOrders,
  ];

  const totalPages =
    firstPage.pagination.totalPages;

  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {
    const result = await getWorkOrders({
      page,
      limit: PAGE_LIMIT,
    });

    workOrders.push(
      ...result.workOrders,
    );
  }

  return workOrders;
}

// UPDATE MUTATION INPUT

interface UpdateWorkOrderVariables {
  id: string;
  data: UpdateWorkOrderData;
}

// CUSTOM HOOK

export function useWorkOrders() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [
    mutationError,
    setMutationError,
  ] = useState<string | null>(null);

  // GET WORK ORDERS

  const workOrdersQuery = useQuery({
    queryKey: WORK_ORDERS_QUERY_KEY,

    queryFn: fetchAllWorkOrders,

    staleTime: 60_000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  // INVALIDATE WORK ORDERS CACHE

  const invalidateWorkOrders =
    async (): Promise<void> => {
      await queryClient.invalidateQueries({
        queryKey: WORK_ORDERS_QUERY_KEY,
      });
    };

  // CREATE MUTATION

  const createMutation = useMutation({
    mutationFn: (
      data: WorkOrderFormData,
    ) => createWorkOrder(data),

    onSuccess: invalidateWorkOrders,
  });

  // UPDATE MUTATION

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: UpdateWorkOrderVariables) =>
      updateWorkOrder(id, data),

    onSuccess: invalidateWorkOrders,
  });

  // DELETE MUTATION

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      deleteWorkOrder(id),

    onSuccess: invalidateWorkOrders,
  });

  // CLEAR MUTATION ERROR

  const clearError = (): void => {
    setMutationError(null);
  };

  // MANUAL REFRESH

  const fetchWorkOrders =
    async (): Promise<void> => {
      setMutationError(null);

      await workOrdersQuery.refetch();
    };

  // ADD WORK ORDER

  const addWorkOrder = async (
    data: WorkOrderFormData,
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
          "Failed to create work order.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // EDIT WORK ORDER

  const editWorkOrder = async (
    id: string,
    data: UpdateWorkOrderData,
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
          "Failed to update work order.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // REMOVE WORK ORDER

  const removeWorkOrder = async (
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
          "Failed to delete work order.",
        ),
      );

      return false;
    } finally {
      mutationLock.current = false;
    }
  };

  // DERIVED STATES

  const workOrders =
    workOrdersQuery.data ?? [];

  const loading =
    workOrdersQuery.isLoading;

  const fetching =
    workOrdersQuery.isFetching;

  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const queryError =
    workOrdersQuery.error
      ? getErrorMessage(
          workOrdersQuery.error,
          "Failed to load work orders.",
        )
      : null;

  const error =
    mutationError ?? queryError;

  // PUBLIC HOOK INTERFACE

  return {
    workOrders,

    loading,
    fetching,
    saving,

    error,
    queryError,
    mutationError,

    clearError,
    fetchWorkOrders,

    addWorkOrder,
    editWorkOrder,
    removeWorkOrder,
  };
}
