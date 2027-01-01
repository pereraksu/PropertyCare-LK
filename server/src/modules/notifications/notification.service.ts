import mongoose, {
  type HydratedDocument,
} from "mongoose";

import Notification, {
  type NotificationDocument,
} from "./notification.model.js";

import { ApiError } from "../../utils/ApiError.js";

import {
  validateNotificationId,
  validateRecipientId,
  validateCreateNotification,
  validateCreateNotifications,
  validateNotificationQuery,
  validateUpdateNotificationStatus,
} from "./notification.validation.js";

import type {
  CreateNotificationInput,
  CreateNotificationsInput,
  NotificationResponse,
  NotificationQuery,
  NotificationListResponse,
  NotificationSummary,
  NotificationStatus,
  MarkAllNotificationsReadResponse,
} from "./notification.types.js";


/* ======================================================
   INTERNAL TYPES
====================================================== */

type NotificationRecord =
  HydratedDocument<NotificationDocument>;


/* ======================================================
   OBJECT ID HELPER
====================================================== */

function toObjectId(
  value: string,
): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(value);
}


/* ======================================================
   ESCAPE SEARCH REGEX
====================================================== */

function escapeRegex(
  value: string,
): string {
  return value.replace(
    /[.*+?^$()|[\]\\]/g,
    "\\$&",
  );
}


/* ======================================================
   DUPLICATE KEY ERROR CHECK
====================================================== */

function isDuplicateKeyError(
  error: unknown,
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}


/* ======================================================
   FORMAT NOTIFICATION RESPONSE
====================================================== */

function formatNotification(
  notification: NotificationRecord,
): NotificationResponse {
  return {
    id: notification._id.toString(),

    title: notification.title,

    message: notification.message,

    category: notification.category,

    priority: notification.priority,

    status: notification.status,

    entityId:
      notification.entityId?.toString() ??
      null,

    entityType:
      notification.entityType ?? null,

    readAt:
      notification.readAt?.toISOString() ??
      null,

    createdAt:
      notification.createdAt.toISOString(),

    updatedAt:
      notification.updatedAt.toISOString(),
  };
}


/* ======================================================
   VALIDATE ACTIVE RECIPIENTS
====================================================== */

async function ensureActiveRecipients(
  recipientIds: string[],
): Promise<void> {
  const User = mongoose.model("User");

  const objectIds = recipientIds.map(
    (id) => toObjectId(id),
  );

  const count = await User.countDocuments({
    _id: {
      $in: objectIds,
    },

    isActive: true,
  });

  if (count !== recipientIds.length) {
    throw new ApiError(
      400,
      "One or more notification recipients are invalid or inactive.",
    );
  }
}


/* ======================================================
   CREATE VALIDATED NOTIFICATION
====================================================== */

async function createValidatedNotification(
  input: CreateNotificationInput,
): Promise<NotificationResponse> {
  const recipientId =
    toObjectId(input.recipientId);

  const eventKey =
    input.eventKey ?? null;

  // Duplicate protection for existing events.
  if (eventKey) {
    const existing =
      await Notification.findOne({
        recipientId,
        eventKey,
      });

    if (existing) {
      return formatNotification(existing);
    }
  }

  try {
    const notification =
      await Notification.create({
        recipientId,

        title: input.title,

        message: input.message,

        category: input.category,

        priority:
          input.priority ?? "Medium",

        status: "Unread",

        entityId:
          input.entityId
            ? toObjectId(input.entityId)
            : null,

        entityType:
          input.entityType ?? null,

        eventKey,

        readAt: null,
      });

    return formatNotification(
      notification,
    );
  } catch (error) {
    // Handle concurrent creation of the same
    // event for the same recipient.
    if (
      eventKey &&
      isDuplicateKeyError(error)
    ) {
      const existing =
        await Notification.findOne({
          recipientId,
          eventKey,
        });

      if (existing) {
        return formatNotification(existing);
      }
    }

    throw error;
  }
}


/* ======================================================
   CREATE SINGLE NOTIFICATION
   Internal backend service
====================================================== */

export async function createNotification(
  input: CreateNotificationInput,
): Promise<NotificationResponse> {
  const data =
    validateCreateNotification(input);

  await ensureActiveRecipients([
    data.recipientId,
  ]);

  return createValidatedNotification(
    data,
  );
}


/* ======================================================
   CREATE MULTIPLE NOTIFICATIONS
   Internal backend service
====================================================== */

export async function createNotifications(
  input: CreateNotificationsInput,
): Promise<NotificationResponse[]> {
  const data =
    validateCreateNotifications(input);

  await ensureActiveRecipients(
    data.recipientIds,
  );

  const notifications:
    NotificationResponse[] = [];

  for (
    const recipientId of data.recipientIds
  ) {
    const notification =
      await createValidatedNotification({
        recipientId,

        title: data.title,

        message: data.message,

        category: data.category,

        priority:
          data.priority ?? "Medium",

        entityId:
          data.entityId ?? null,

        entityType:
          data.entityType ?? null,

        eventKey:
          data.eventKey ?? null,
      });

    notifications.push(notification);
  }

  return notifications;
}


/* ======================================================
   GET USER NOTIFICATIONS
====================================================== */

export async function getNotifications(
  userId: string,

  query: NotificationQuery = {},
): Promise<NotificationListResponse> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const filters =
    validateNotificationQuery({
      ...query,
    });

  const page =
    filters.page ?? 1;

  const limit =
    filters.limit ?? 20;

  const skip =
    (page - 1) * limit;

  // Always restrict notifications to
  // the authenticated user.
  const filter:
    mongoose.QueryFilter<NotificationDocument> = {
      recipientId,
    };

  if (filters.category) {
    filter.category =
      filters.category;
  }

  if (filters.priority) {
    filter.priority =
      filters.priority;
  }

  if (filters.status) {
    filter.status =
      filters.status;
  }

  if (filters.search) {
    const search = new RegExp(
      escapeRegex(filters.search),
      "i",
    );

    filter.$or = [
      {
        title: search,
      },
      {
        message: search,
      },
    ];
  }

  const [notifications, total] =
    await Promise.all([
      Notification.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments(
        filter,
      ),
    ]);

  return {
    notifications:
      notifications.map(
        formatNotification,
      ),

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(total / limit),
    },
  };
}


/* ======================================================
   GET SINGLE NOTIFICATION
====================================================== */

export async function getNotificationById(
  userId: string,

  notificationId: string,
): Promise<NotificationResponse> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const id = toObjectId(
    validateNotificationId(
      notificationId,
    ),
  );

  const notification =
    await Notification.findOne({
      _id: id,
      recipientId,
    });

  if (!notification) {
    throw new ApiError(
      404,
      "Notification not found.",
    );
  }

  return formatNotification(
    notification,
  );
}


/* ======================================================
   GET NOTIFICATION SUMMARY
====================================================== */

export async function getNotificationSummary(
  userId: string,
): Promise<NotificationSummary> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const [summary] =
    await Notification.aggregate<
      NotificationSummary
    >([
      {
        $match: {
          recipientId,
        },
      },

      {
        $group: {
          _id: null,

          totalNotifications: {
            $sum: 1,
          },

          unreadNotifications: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "Unread",
                  ],
                },
                1,
                0,
              ],
            },
          },

          readNotifications: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "Read",
                  ],
                },
                1,
                0,
              ],
            },
          },

          urgentNotifications: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$priority",
                    "Urgent",
                  ],
                },
                1,
                0,
              ],
            },
          },

          highPriorityNotifications: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$priority",
                    "High",
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },

      {
        $project: {
          _id: 0,
        },
      },
    ]);

  return (
    summary ?? {
      totalNotifications: 0,

      unreadNotifications: 0,

      readNotifications: 0,

      urgentNotifications: 0,

      highPriorityNotifications: 0,
    }
  );
}


/* ======================================================
   UPDATE NOTIFICATION STATUS
====================================================== */

export async function updateNotificationStatus(
  userId: string,

  notificationId: string,

  status: NotificationStatus,
): Promise<NotificationResponse> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const id = toObjectId(
    validateNotificationId(
      notificationId,
    ),
  );

  const data =
    validateUpdateNotificationStatus({
      status,
    });

  // Update only when the status actually changes.
  // Repeated Read requests preserve the readAt time.
  const notification =
    await Notification.findOneAndUpdate(
      {
        _id: id,

        recipientId,

        status: {
          $ne: data.status,
        },
      },
      {
        $set: {
          status: data.status,

          readAt:
            data.status === "Read"
              ? new Date()
              : null,
        },
      },
      {
        new: true,

        runValidators: true,
      },
    );

  if (notification) {
    return formatNotification(
      notification,
    );
  }

  return getNotificationById(
    userId,
    notificationId,
  );
}


/* ======================================================
   MARK NOTIFICATION AS READ
====================================================== */

export async function markNotificationAsRead(
  userId: string,

  notificationId: string,
): Promise<NotificationResponse> {
  return updateNotificationStatus(
    userId,
    notificationId,
    "Read",
  );
}


/* ======================================================
   MARK NOTIFICATION AS UNREAD
====================================================== */

export async function markNotificationAsUnread(
  userId: string,

  notificationId: string,
): Promise<NotificationResponse> {
  return updateNotificationStatus(
    userId,
    notificationId,
    "Unread",
  );
}


/* ======================================================
   MARK ALL USER NOTIFICATIONS AS READ
====================================================== */

export async function markAllNotificationsAsRead(
  userId: string,
): Promise<MarkAllNotificationsReadResponse> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const result =
    await Notification.updateMany(
      {
        recipientId,

        status: "Unread",
      },
      {
        $set: {
          status: "Read",

          readAt: new Date(),
        },
      },
      {
        runValidators: true,
      },
    );

  return {
    modifiedCount:
      result.modifiedCount,
  };
}


/* ======================================================
   DELETE USER NOTIFICATION
====================================================== */

export async function deleteNotification(
  userId: string,

  notificationId: string,
): Promise<void> {
  const recipientId = toObjectId(
    validateRecipientId(userId),
  );

  const id = toObjectId(
    validateNotificationId(
      notificationId,
    ),
  );

  const notification =
    await Notification.findOneAndDelete({
      _id: id,

      recipientId,
    });

  if (!notification) {
    throw new ApiError(
      404,
      "Notification not found.",
    );
  }
}