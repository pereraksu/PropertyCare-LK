import User from "../auth/auth.model.js";

import { createNotification } from "./notification.service.js";

import type {
  CreateNotificationInput,
  NotificationCategory,
} from "./notification.types.js";

import type {
  NotificationSettingsData,
} from "../settings/settings.types.js";


/* MANAGEMENT NOTIFICATION EVENT */

type ManagementNotificationEvent = Omit<
  CreateNotificationInput,
  "recipientId" | "eventKey"
> & {
  eventKey: string;
};


/* CATEGORY PREFERENCE MAPPING */

const CATEGORY_PREFERENCES: Partial<
  Record<
    NotificationCategory,
    keyof NotificationSettingsData
  >
> = {
  Property: "propertyUpdates",
  Maintenance: "maintenanceAlerts",
  Quotation: "quotationAlerts",
  "Work Order": "workOrderAlerts",
  Expense: "paymentAlerts",
};


/* CHECK NOTIFICATION PREFERENCES */

function canReceiveNotification(
  preferences: NotificationSettingsData | undefined,
  category: NotificationCategory,
): boolean {

  if (!preferences) {
    return true;
  }

  if (preferences.systemNotifications === false) {
    return false;
  }

  const preferenceKey =
    CATEGORY_PREFERENCES[category];

  if (!preferenceKey) {
    return true;
  }

  return preferences[preferenceKey] !== false;
}


/* SEND MANAGEMENT NOTIFICATIONS */

export async function notifyManagement(
  event: ManagementNotificationEvent,
): Promise<void> {

  try {

    const recipients = await User.find({
      isActive: true,

      role: {
        $in: ["admin", "manager"],
      },
    }).select("_id notificationPreferences");

    for (const recipient of recipients) {

      const allowed = canReceiveNotification(
        recipient.notificationPreferences,
        event.category,
      );

      if (!allowed) {
        continue;
      }

      try {

        await createNotification({
          ...event,

          recipientId: recipient._id.toString(),
        });

      } catch (error) {

        console.error(
          "[Notification delivery failed]",

          event.eventKey,

          recipient._id.toString(),

          error instanceof Error
            ? error.name
            : "Unknown error",
        );

      }

    }

  } catch (error) {

    console.error(
      "[Notification recipient lookup failed]",

      event.eventKey,

      error instanceof Error
        ? error.name
        : "Unknown error",
    );

  }

}
