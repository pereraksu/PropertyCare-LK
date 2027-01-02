import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import axios from "axios";

import {
  getProperties,
  createProperty,
  updateProperty,
  deleteProperty,
} from "../api/property.api";

import type {
  Property,
  PropertyFormData,
} from "../types/property.types";

const PROPERTY_QUERY_KEY = ["properties"] as const;

// Error handling
function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      "Something went wrong."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

// Fetch all properties
async function fetchAllProperties(): Promise<Property[]> {
  const firstPage = await getProperties({
    page: 1,
    limit: 10,
  });

  const allProperties = [...firstPage.properties];

  for (
    let page = 2;
    page <= firstPage.pagination.totalPages;
    page++
  ) {
    const result = await getProperties({
      page,
      limit: 10,
    });

    allProperties.push(...result.properties);
  }

  return allProperties;
}

// Main properties hook
export function useProperties() {
  const queryClient = useQueryClient();

  const [mutationError, setMutationError] =
    useState<string | null>(null);

  // GET properties
  const propertiesQuery = useQuery({
    queryKey: PROPERTY_QUERY_KEY,
    queryFn: fetchAllProperties,
    staleTime: 60 * 1000,
    retry: 1,
    // A unit mutation can change property status on the backend.
    // Reload when returning from another feature page.
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });

  // POST property
  const createMutation = useMutation({
    mutationFn: createProperty,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: PROPERTY_QUERY_KEY,
      });
    },
  });

  // PATCH property
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<PropertyFormData>;
    }) => updateProperty(id, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: PROPERTY_QUERY_KEY,
      });
    },
  });

  // DELETE property
  const deleteMutation = useMutation({
    mutationFn: deleteProperty,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: PROPERTY_QUERY_KEY,
      });
    },
  });

  // Saving state
  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  // Reload properties
  async function fetchProperties(): Promise<void> {
    setMutationError(null);

    await propertiesQuery.refetch();
  }

  // Add property
  async function addProperty(
    data: PropertyFormData
  ): Promise<boolean> {
    if (saving) return false;

    setMutationError(null);

    try {
      await createMutation.mutateAsync(data);

      return true;
    } catch (error) {
      setMutationError(getErrorMessage(error));

      return false;
    }
  }

  // Edit property
  async function editProperty(
    id: string,
    data: Partial<PropertyFormData>
  ): Promise<boolean> {
    if (saving) return false;

    setMutationError(null);

    try {
      await updateMutation.mutateAsync({
        id,
        data,
      });

      return true;
    } catch (error) {
      setMutationError(getErrorMessage(error));

      return false;
    }
  }

  // Remove property
  async function removeProperty(
    id: string
  ): Promise<boolean> {
    if (saving) return false;

    setMutationError(null);

    try {
      await deleteMutation.mutateAsync(id);

      return true;
    } catch (error) {
      setMutationError(getErrorMessage(error));

      return false;
    }
  }

  // Combined error state
  const error =
    mutationError ||
    (propertiesQuery.error
      ? getErrorMessage(propertiesQuery.error)
      : null);

  return {
    properties: propertiesQuery.data ?? [],
    loading: propertiesQuery.isPending,
    saving,
    error,
    fetchProperties,
    addProperty,
    editProperty,
    removeProperty,
  };
}
