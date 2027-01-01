import mongoose, { Schema } from "mongoose";

import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_STATUSES,
  NOTIFICATION_ENTITY_TYPES,
  type NotificationData,
} from "./notification.types.js";


/* ======================================================
   NOTIFICATION DOCUMENT
====================================================== */

export interface NotificationDocument
  extends Omit<
    NotificationData,
    | "recipientId"
    | "entityId"
    | "readAt"
  > {
  recipientId: mongoose.Types.ObjectId;

  entityId: mongoose.Types.ObjectId | null;

  readAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}


/* ======================================================
   NOTIFICATION SCHEMA
====================================================== */

const notificationSchema =
  new Schema<NotificationDocument>(
    {
      recipientId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },

      message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000,
      },

      category: {
        type: String,
        enum: NOTIFICATION_CATEGORIES,
        required: true,
      },

      priority: {
        type: String,
        enum: NOTIFICATION_PRIORITIES,
        required: true,
        default: "Medium",
      },

      status: {
        type: String,
        enum: NOTIFICATION_STATUSES,
        required: true,
        default: "Unread",
      },

      entityId: {
        type: Schema.Types.ObjectId,
        default: null,
      },

      entityType: {
        type: String,
        enum: [
          ...NOTIFICATION_ENTITY_TYPES,
          null,
        ],
        default: null,
      },

      eventKey: {
        type: String,
        trim: true,
        maxlength: 250,
        default: null,
      },

      readAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
      versionKey: false,
      collection: "notifications",
    },
  );


/* ======================================================
   DATABASE INDEXES
====================================================== */

// User-specific notifications and pagination
notificationSchema.index({
  recipientId: 1,
  createdAt: -1,
  _id: -1,
});


// Read / Unread filtering
notificationSchema.index({
  recipientId: 1,
  status: 1,
  createdAt: -1,
  _id: -1,
});


// Category filtering
notificationSchema.index({
  recipientId: 1,
  category: 1,
  createdAt: -1,
  _id: -1,
});


// Priority filtering
notificationSchema.index({
  recipientId: 1,
  priority: 1,
  createdAt: -1,
  _id: -1,
});


// Related entity lookup
notificationSchema.index({
  entityType: 1,
  entityId: 1,
});


// Prevent duplicate notifications for the
// same event and recipient.
//
// Notifications without an eventKey
// are excluded from the unique index.
notificationSchema.index(
  {
    recipientId: 1,
    eventKey: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      eventKey: {
        $type: "string",
      },
    },
  },
);


/* ======================================================
   NOTIFICATION MODEL
====================================================== */

const Notification =
  mongoose.model<NotificationDocument>(
    "Notification",
    notificationSchema,
  );

export default Notification;