import { ApiError } from "../../utils/ApiError.js";

import {
  SUPPORTED_TIMEZONES,
  SUPPORTED_LANGUAGES,
  SUPPORTED_DATE_FORMATS,
  SUPPORTED_PAGE_SIZES,

  type UpdateProfileInput,
  type CompanySettingsData,
  type NotificationSettingsData,
  type GeneralSettingsData,
} from "./settings.types.js";

/* ======================================================
   REQUEST VALIDATION HELPERS
====================================================== */

function getBody(
  body: unknown,
  allowedFields: readonly string[],
): Record<string, unknown> {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new ApiError(
      400,
      "Invalid request body.",
    );
  }

  const data =
    body as Record<string, unknown>;

  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      throw new ApiError(
        400,
        `Field '${field}' is not allowed.`,
      );
    }
  }

  return data;
}

function readText(
  value: unknown,
  field: string,
  min: number,
  max: number,
): string {
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      `${field} must be a string.`,
    );
  }

  const result = value.trim();

  if (
    result.length < min ||
    result.length > max
  ) {
    throw new ApiError(
      400,
      `${field} must contain ${min} to ${max} characters.`,
    );
  }

  return result;
}

function readBoolean(
  value: unknown,
  field: string,
): boolean {
  if (typeof value !== "boolean") {
    throw new ApiError(
      400,
      `${field} must be true or false.`,
    );
  }

  return value;
}

function readOption<T extends string | number>(
  value: unknown,
  options: readonly T[],
  field: string,
): T {
  if (!options.includes(value as T)) {
    throw new ApiError(
      400,
      `Invalid value for ${field}.`,
    );
  }

  return value as T;
}

/* ======================================================
   AVATAR VALIDATION
====================================================== */

function validateAvatar(
  value: unknown,
): string {
  const avatar = readText(
    value,
    "Profile photo",
    0,
    700000,
  );

  if (avatar === "") {
    return "";
  }

  const match = avatar.match(
    /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/,
  );

  if (!match) {
    throw new ApiError(
      400,
      "Profile photo must be a JPG, PNG or WebP image.",
    );
  }

  const mime = match[1];
  const encoded = match[2];

  if (
    !encoded ||
    encoded.length % 4 !== 0
  ) {
    throw new ApiError(
      400,
      "Invalid profile image data.",
    );
  }

  const bytes = Buffer.from(
    encoded,
    "base64",
  );

  if (
    bytes.length === 0 ||
    bytes.length > 512 * 1024 ||
    bytes.toString("base64") !== encoded
  ) {
    throw new ApiError(
      400,
      "Profile image must contain valid data and must not exceed 512 KiB.",
    );
  }

  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  const isPng =
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a,
      ]),
    );

  const isWebp =
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";

  const validSignature =
    (mime === "jpeg" && isJpeg) ||
    (mime === "png" && isPng) ||
    (mime === "webp" && isWebp);

  if (!validSignature) {
    throw new ApiError(
      400,
      "Profile photo content does not match its declared image type.",
    );
  }

  return avatar;
}

/* ======================================================
   PROFILE VALIDATION
====================================================== */

export function validateUpdateProfile(
  body: unknown,
): UpdateProfileInput {
  const data = getBody(body, [
    "fullName",
    "phone",
    "avatar",
    "bio",
  ]);

  return {
    fullName: readText(
      data.fullName,
      "Full name",
      2,
      100,
    ),

    phone: readText(
      data.phone,
      "Phone number",
      0,
      30,
    ),

    avatar: validateAvatar(
      data.avatar,
    ),

    bio: readText(
      data.bio,
      "Bio",
      0,
      500,
    ),
  };
}

/* ======================================================
   COMPANY SETTINGS VALIDATION
====================================================== */

export function validateCompanySettings(
  body: unknown,
): CompanySettingsData {
  const data = getBody(body, [
    "companyName",
    "registrationNumber",
    "email",
    "phone",
    "address",
    "city",
    "country",
    "website",
  ]);

  const email = readText(
    data.email,
    "Company email",
    1,
    254,
  ).toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(
      400,
      "Please enter a valid company email.",
    );
  }

  const website = readText(
    data.website,
    "Website",
    0,
    500,
  );

  if (website) {
    try {
      const url = new URL(website);

      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname ||
        url.username ||
        url.password
      ) {
        throw new Error("Invalid website.");
      }
    } catch {
      throw new ApiError(
        400,
        "Website must be a valid HTTP or HTTPS URL.",
      );
    }
  }

  return {
    companyName: readText(
      data.companyName,
      "Company name",
      1,
      150,
    ),

    registrationNumber: readText(
      data.registrationNumber,
      "Registration number",
      0,
      100,
    ),

    email,

    phone: readText(
      data.phone,
      "Company phone",
      0,
      30,
    ),

    address: readText(
      data.address,
      "Address",
      0,
      500,
    ),

    city: readText(
      data.city,
      "City",
      0,
      100,
    ),

    country: readText(
      data.country,
      "Country",
      1,
      100,
    ),

    website,
  };
}

/* ======================================================
   NOTIFICATION SETTINGS VALIDATION
====================================================== */

export function validateNotificationSettings(
  body: unknown,
): NotificationSettingsData {
  const data = getBody(body, [
    "emailNotifications",
    "systemNotifications",
    "maintenanceAlerts",
    "quotationAlerts",
    "workOrderAlerts",
    "paymentAlerts",
    "propertyUpdates",
    "weeklyReports",
  ]);

  const emailNotifications = readBoolean(
    data.emailNotifications,
    "Email notifications",
  );

  const weeklyReports = readBoolean(
    data.weeklyReports,
    "Weekly reports",
  );

  if (emailNotifications || weeklyReports) {
    throw new ApiError(
      400,
      "Email delivery and weekly reports are not currently available.",
    );
  }

  return {
    emailNotifications: false,

    systemNotifications: readBoolean(
      data.systemNotifications,
      "System notifications",
    ),

    maintenanceAlerts: readBoolean(
      data.maintenanceAlerts,
      "Maintenance alerts",
    ),

    quotationAlerts: readBoolean(
      data.quotationAlerts,
      "Quotation alerts",
    ),

    workOrderAlerts: readBoolean(
      data.workOrderAlerts,
      "Work order alerts",
    ),

    paymentAlerts: readBoolean(
      data.paymentAlerts,
      "Payment alerts",
    ),

    propertyUpdates: readBoolean(
      data.propertyUpdates,
      "Property updates",
    ),

    weeklyReports: false,
  };
}

/* ======================================================
   GENERAL SETTINGS VALIDATION
====================================================== */

export function validateGeneralSettings(
  body: unknown,
): GeneralSettingsData {
  const data = getBody(body, [
    "currency",
    "timezone",
    "language",
    "dateFormat",
    "itemsPerPage",
  ]);

  return {
    currency: readOption(
      data.currency,
      ["LKR"] as const,
      "Currency",
    ),

    timezone: readOption(
      data.timezone,
      SUPPORTED_TIMEZONES,
      "Timezone",
    ),

    language: readOption(
      data.language,
      SUPPORTED_LANGUAGES,
      "Language",
    ),

    dateFormat: readOption(
      data.dateFormat,
      SUPPORTED_DATE_FORMATS,
      "Date format",
    ),

    itemsPerPage: readOption(
      data.itemsPerPage,
      SUPPORTED_PAGE_SIZES,
      "Items per page",
    ),
  };
}
