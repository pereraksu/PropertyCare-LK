
import { useRef, useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import axios from "axios";

import {
  getUnits,
  createUnit,
  updateUnit,
  deleteUnit,
} from "../api/unit.api";

import type {
  Unit,
  UnitFormData,
  UpdateUnitData,
} from "../types/unit.types";

// Query cache key

export const UNIT_QUERY_KEY = [
  "units",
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

// Fetch all unit pages

async function fetchAllUnits(): Promise<Unit[]> {
  const firstPage = await getUnits({
    page: 1,
    limit: 10,
  });

  const allUnits = [
    ...firstPage.units,
  ];

  for (
    let page = 2;
    page <= firstPage.pagination.totalPages;
    page++
  ) {
    const result = await getUnits({
      page,
      limit: 10,
    });

    allUnits.push(
      ...result.units,
    );
  }

  return allUnits;
}

// Main Units Hook

export function useUnits() {
  const queryClient = useQueryClient();

  const mutationLock = useRef(false);

  const [
    mutationError,
    setMutationError,
  ] = useState<string | null>(null);

  // GET units

  const unitsQuery = useQuery({
    queryKey: UNIT_QUERY_KEY,
    queryFn: fetchAllUnits,

    staleTime: 60 * 1000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  // Refresh Units cache

  async function refreshUnits(): Promise<void> {
    await queryClient.invalidateQueries({
      queryKey: UNIT_QUERY_KEY,
    });
  }

  // POST unit

  const createMutation = useMutation({
    mutationFn: createUnit,

    onSuccess: refreshUnits,
  });

  // PATCH unit

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateUnitData;
    }) => updateUnit(id, data),

    onSuccess: refreshUnits,
  });

  // DELETE unit

  const deleteMutation = useMutation({
    mutationFn: deleteUnit,

    onSuccess: refreshUnits,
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

  // Reload units

  async function fetchUnits(): Promise<void> {
    setMutationError(null);

    await unitsQuery.refetch();
  }

  // Add unit

  async function addUnit(
    data: UnitFormData,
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

  // Edit unit

  async function editUnit(
    id: string,
    data: UpdateUnitData,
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

  // Remove unit

  async function removeUnit(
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

  const queryError = unitsQuery.error
    ? getErrorMessage(unitsQuery.error)
    : null;

  // Combined error

  const error =
    mutationError || queryError;

  return {
    units: unitsQuery.data ?? [],

    loading: unitsQuery.isPending,

    fetching: unitsQuery.isFetching,

    saving,

    error,

    queryError,

    mutationError,

    clearError,

    fetchUnits,

    addUnit,

    editUnit,

    removeUnit,
  };
}
