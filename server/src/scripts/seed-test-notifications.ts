import { env } from "../config/env.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "../config/database.js";

import User from "../modules/auth/auth.model.js";

import Notification from "../modules/notifications/notification.model.js";

import {
  createNotification,
  createNotifications,
} from "../modules/notifications/notification.service.js";


/* ======================================================
   SEED TEST NOTIFICATIONS
====================================================== */

async function seedTestNotifications(): Promise<void> {
  let connected = false;

  try {
    // Prevent test records from being inserted
    // into the production environment.
    if (env.NODE_ENV !== "development") {
      throw new Error(
        "This script can only run in development.",
      );
    }

    const adminEmail =
      process.argv[2]?.trim().toLowerCase();

    const staffEmail =
      process.argv[3]?.trim().toLowerCase();

    if (!adminEmail || !staffEmail) {
      throw new Error(
        "Admin and Staff email addresses are required.",
      );
    }

    await connectDatabase();

    connected = true;

    await Notification.init();

    const admin = await User.findOne({
      email: adminEmail,
      role: "admin",
      isActive: true,
    });

    const staff = await User.findOne({
      email: staffEmail,
      role: "staff",
      isActive: true,
    });

    if (!admin) {
      throw new Error(
        "Active Admin account not found.",
      );
    }

    if (!staff) {
      throw new Error(
        "Active Staff account not found.",
      );
    }

    const adminId =
      admin._id.toString();

    const staffId =
      staff._id.toString();


    /* ==================================================
       TEST NOTIFICATION 01
       Admin only
    =================================================== */

    await createNotification({
      recipientId: adminId,

      title:
        "TEST - New Maintenance Request",

      message:
        "A test water leakage maintenance request has been submitted.",

      category: "Maintenance",

      priority: "High",

      eventKey:
        "test:notifications:maintenance:001",
    });


    /* ==================================================
       TEST NOTIFICATION 02
       Admin only
    =================================================== */

    await createNotification({
      recipientId: adminId,

      title:
        "TEST - Quotation Received",

      message:
        "A test contractor quotation has been submitted for approval.",

      category: "Quotation",

      priority: "Medium",

      eventKey:
        "test:notifications:quotation:002",
    });


    /* ==================================================
       TEST NOTIFICATION 03
       Admin only
    =================================================== */

    await createNotification({
      recipientId: adminId,

      title:
        "TEST - Overdue Payment",

      message:
        "A test property expense payment is overdue.",

      category: "Expense",

      priority: "Urgent",

      eventKey:
        "test:notifications:expense:003",
    });


    /* ==================================================
       TEST NOTIFICATION 04
       Admin and Staff
    =================================================== */

    await createNotifications({
      recipientIds: [
        adminId,
        staffId,
      ],

      title:
        "TEST - Work Order Completed",

      message:
        "A test maintenance work order has been completed.",

      category: "Work Order",

      priority: "Low",

      eventKey:
        "test:notifications:work-order:004",
    });


    /* ==================================================
       VERIFY TEST NOTIFICATION COUNTS
    =================================================== */

    const adminCount =
      await Notification.countDocuments({
        recipientId: admin._id,

        eventKey: /^test:notifications:/,
      });

    const staffCount =
      await Notification.countDocuments({
        recipientId: staff._id,

        eventKey: /^test:notifications:/,
      });

    console.log(
      "----------------------------------",
    );

    console.log(
      "Test notifications are ready.",
    );

    console.log(
      "----------------------------------",
    );

    console.log(
      `Admin test notifications: ${adminCount}`,
    );

    console.log(
      `Staff test notifications: ${staffCount}`,
    );

    console.log(
      "----------------------------------",
    );

  } catch (error) {
    console.error(
      "Failed to seed test notifications:",
      error,
    );

    process.exitCode = 1;

  } finally {
    if (connected) {
      await disconnectDatabase();
    }
  }
}

void seedTestNotifications();