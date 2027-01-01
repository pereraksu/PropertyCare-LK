import User from "../auth/auth.model.js";

import { createNotification } from "./notification.service.js";

import type { CreateNotificationInput } from "./notification.types.js";

type ManagementNotificationEvent = Omit<
  CreateNotificationInput,
  "recipientId" | "eventKey"
> & {
  eventKey: string;
};

/**
 * Send a persisted notification to active management accounts.
 * Called after a successful domain write, never from public request input.
 * Delivery is best-effort: a notification failure must not report
 * an already committed maintenance write as failed.
 */
export async function notifyManagement(
  event: ManagementNotificationEvent,
): Promise<void> {
  try {
    const recipients = await User.find({
      isActive: true,
      role: { $in: ["admin", "manager"] },
    }).select("_id");

    // Process recipients individually so a deactivated account or
    // a single delivery failure does not block every other recipient.
    for (const recipient of recipients) {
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
          error instanceof Error ? error.name : "Unknown error",
        );
      }
    }
  } catch (error) {
    console.error(
      "[Notification recipient lookup failed]",
      event.eventKey,
      error instanceof Error ? error.name : "Unknown error",
    );
  }
}
