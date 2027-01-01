import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useAuth } from "../../auth/hooks/useAuth";
import { getDashboardOverview } from "../api/dashboard.api";

export function useDashboard() {
  const { user } = useAuth();
  const role = user?.role;
  const enabled = Boolean(user?.id && user.isActive) &&
    (role === "admin" || role === "manager" || role === "staff");

  const query = useQuery({
    queryKey: ["dashboard", "overview", user?.id ?? null, role ?? null],
    queryFn: async ({ signal }) => {
      const data = await getDashboardOverview(signal);
      if (data.role !== role) {
        throw new Error("Your account permissions have changed. Please sign in again.");
      }
      return data;
    },
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
    retry: (count, error) => {
      if (isAxiosError(error) &&
          (error.response?.status === 401 || error.response?.status === 403)) {
        return false;
      }
      return count < 1;
    },
  });

  const errorMessage = isAxiosError<{ message?: string }>(query.error)
    ? query.error.response?.data?.message || query.error.message
    : query.error instanceof Error
      ? query.error.message
      : "Could not load dashboard.";

  return {
    ...query,
    user,
    enabled,
    errorMessage,
    data: enabled && query.data?.role === role ? query.data : undefined,
  };
}
