import api from "../../../lib/api";

import { isAxiosError } from "axios";

import type {
  CompanySettingsData,
  NotificationSettingsData,
} from "../types/settings.types";

import type {
  AppSettingsResponse,
  UpdateProfileInput,
  GeneralPreferences,
  ChangePasswordInput,
  SettingsApiResponse,
} from "../types/settings.api.types";


/* GET SETTINGS */

export async function getSettings():
  Promise<AppSettingsResponse> {

  const response = await api.get<
    SettingsApiResponse<AppSettingsResponse>
  >("/settings");

  return response.data.data;
}


/* UPDATE PROFILE */

export async function updateProfileSettings(
  input: UpdateProfileInput,
): Promise<AppSettingsResponse> {

  const response = await api.patch<
    SettingsApiResponse<AppSettingsResponse>
  >("/settings/profile", input);

  return response.data.data;
}


/* UPDATE COMPANY SETTINGS */

export async function updateCompanySettings(
  input: CompanySettingsData,
): Promise<AppSettingsResponse> {

  const response = await api.patch<
    SettingsApiResponse<AppSettingsResponse>
  >("/settings/company", input);

  return response.data.data;
}


/* UPDATE NOTIFICATION PREFERENCES */

export async function updateNotificationSettings(
  input: NotificationSettingsData,
): Promise<AppSettingsResponse> {

  const response = await api.patch<
    SettingsApiResponse<AppSettingsResponse>
  >("/settings/notifications", input);

  return response.data.data;
}


/* UPDATE GENERAL PREFERENCES */

export async function updateGeneralSettings(
  input: GeneralPreferences,
): Promise<AppSettingsResponse> {

  const response = await api.patch<
    SettingsApiResponse<AppSettingsResponse>
  >("/settings/general", input);

  return response.data.data;
}


/* CHANGE PASSWORD */

export async function changePassword(
  input: ChangePasswordInput,
): Promise<void> {

  await api.patch("/auth/change-password", input);
}


/* ERROR HANDLING */

export function getSettingsErrorMessage(
  error: unknown,
): string {

  if (isAxiosError(error)) {

    return (
      error.response?.data?.message ||
      error.message ||
      "Settings request failed."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}
