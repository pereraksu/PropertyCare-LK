import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "../../auth/hooks/useAuth";

import type {
  AuthUser,
} from "../../auth/types/auth.types";

import {
  getSettings,
  updateProfileSettings,
  updateCompanySettings,
  updateNotificationSettings,
  updateGeneralSettings,
  changePassword,
  getSettingsErrorMessage,
} from "../api/settings.api";

import type {
  AppSettingsResponse,
} from "../types/settings.api.types";


/* ======================================================
   SETTINGS CUSTOM HOOK
====================================================== */

export function useSettings() {

  const { user, refreshUser } = useAuth();

  const queryClient = useQueryClient();

  const userId = user?.id;

  const role = user?.role;

  const enabled = Boolean(
    userId &&
    user?.isActive &&
    (
      role === "admin" ||
      role === "manager" ||
      role === "staff"
    )
  );

  const queryKey = [
    "settings",
    userId ?? null,
    role ?? null,
  ] as const;


  /* ====================================================
     VERIFY ACCOUNT IDENTITY
  ==================================================== */

  function verifyAccount(
    data: AppSettingsResponse,
  ): AppSettingsResponse {

    if (
      data.account.id !== userId ||
      data.account.role !== role
    ) {

      throw new Error(
        "Your account permissions have changed. Please sign in again."
      );

    }

    return data;
  }


  /* ====================================================
     FETCH SETTINGS
  ==================================================== */

  const settingsQuery = useQuery({

    queryKey,

    queryFn: async () => {
      return verifyAccount(await getSettings());
    },

    enabled,

    staleTime: 0,

    gcTime: 0,

    retry: false,

    refetchOnMount: "always",

    refetchOnWindowFocus: true,

  });


  /* ====================================================
     UPDATE SETTINGS CACHE
  ==================================================== */

  async function applySavedSettings(
    data: AppSettingsResponse,
  ): Promise<void> {

    verifyAccount(data);

    await queryClient.cancelQueries({
      queryKey,
      exact: true,
    });

    const currentUser =
      queryClient.getQueryData<AuthUser | null>(
        ["auth", "me"]
      );

    if (
      currentUser?.id === userId &&
      currentUser?.role === role
    ) {

      queryClient.setQueryData(
        queryKey,
        data,
      );

    }

  }


  /* ====================================================
     PROFILE MUTATION
  ==================================================== */

  const profileMutation = useMutation({

    mutationFn: updateProfileSettings,

    onSuccess: async (data) => {

      await applySavedSettings(data);

      await refreshUser();

    },

  });


  /* ====================================================
     COMPANY MUTATION
  ==================================================== */

  const companyMutation = useMutation({

    mutationFn: updateCompanySettings,

    onSuccess: applySavedSettings,

  });


  /* ====================================================
     NOTIFICATION PREFERENCES MUTATION
  ==================================================== */

  const notificationMutation = useMutation({

    mutationFn: updateNotificationSettings,

    onSuccess: applySavedSettings,

  });


  /* ====================================================
     GENERAL PREFERENCES MUTATION
  ==================================================== */

  const generalMutation = useMutation({

    mutationFn: updateGeneralSettings,

    onSuccess: applySavedSettings,

  });


  /* ====================================================
     CHANGE PASSWORD MUTATION
  ==================================================== */

  const passwordMutation = useMutation({

    mutationFn: changePassword,

    onSuccess: async () => {

      const currentUser =
        queryClient.getQueryData<AuthUser | null>(
          ["auth", "me"]
        );

      if (currentUser?.id !== userId) {
        return;
      }

      await queryClient.cancelQueries();

      // Backend invalidates the authentication session.
      queryClient.setQueryData(
        ["auth", "me"],
        null,
      );

      queryClient.removeQueries({

        predicate: (query) =>
          query.queryKey[0] !== "auth",

      });

    },

  });


  /* ====================================================
     LOADING AND SAVING STATES
  ==================================================== */

  const saving =

    profileMutation.isPending ||

    companyMutation.isPending ||

    notificationMutation.isPending ||

    generalMutation.isPending ||

    passwordMutation.isPending;


  /* ====================================================
     HOOK RESPONSE
  ==================================================== */

  return {

    user,

    enabled,

    settings:
      enabled &&
      !settingsQuery.isError &&
      settingsQuery.data?.account.id === userId &&
      settingsQuery.data?.account.role === role
        ? settingsQuery.data
        : undefined,

    loading: settingsQuery.isPending,

    refreshing: settingsQuery.isFetching,

    saving,

    isError: settingsQuery.isError,

    error: settingsQuery.error
      ? getSettingsErrorMessage(
          settingsQuery.error,
        )
      : null,

    refresh: settingsQuery.refetch,

    saveProfile: profileMutation.mutateAsync,

    saveCompany: companyMutation.mutateAsync,

    saveNotifications:
      notificationMutation.mutateAsync,

    saveGeneral: generalMutation.mutateAsync,

    changePassword:
      passwordMutation.mutateAsync,

  };

}
