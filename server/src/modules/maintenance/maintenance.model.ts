import mongoose, { Schema } from "mongoose";

import type { Types } from "mongoose";

import type {
  MaintenanceData,
} from "./maintenance.types.js";

import {
  MAINTENANCE_STATUSES,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_CATEGORIES,
} from "./maintenance.types.js";

export interface MaintenanceDocument
  extends Omit<
    MaintenanceData,
    "propertyId" | "unitId" | "reportedDate"
  > {
  propertyId: Types.ObjectId;

  unitId: Types.ObjectId | null;

  reportedDate: Date;

  createdAt: Date;

  updatedAt: Date;

  // Internal revision used to serialize linked work order changes.
  workOrderSyncVersion?: number;
}

const maintenanceSchema =
  new Schema<MaintenanceDocument>(
    {
      title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },

      propertyId: {
        type: Schema.Types.ObjectId,
        ref: "Property",
        required: true,
      },

      unitId: {
        type: Schema.Types.ObjectId,
        ref: "Unit",
        default: null,
      },

      category: {
        type: String,
        enum: MAINTENANCE_CATEGORIES,
        required: true,
      },

      description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 3000,
      },

      priority: {
        type: String,
        enum: MAINTENANCE_PRIORITIES,
        required: true,
        default: "Medium",
      },

      status: {
        type: String,
        enum: MAINTENANCE_STATUSES,
        required: true,
        default: "Pending",
      },

      workOrderSyncVersion: {
        type: Number,
        default: 0,
        min: 0,
      },

      reportedDate: {
        type: Date,
        required: true,
      },

      assignedTo: {
        type: String,
        trim: true,
        maxlength: 150,
        default: "",
      },

      estimatedCost: {
        type: Number,
        required: true,
        min: 0,
        default: 0,

        validate: {
          validator: Number.isFinite,
          message:
            "Estimated cost must be a finite number.",
        },
      },
    },

    {
      timestamps: true,

      versionKey: false,

      collection: "maintenance_requests",
    },
  );

// Property-based filtering
maintenanceSchema.index({
  propertyId: 1,
  status: 1,
});

// Unit-based filtering
maintenanceSchema.index({
  unitId: 1,
});

// Category filtering
maintenanceSchema.index({
  category: 1,
});

// Priority and status filtering
maintenanceSchema.index({
  priority: 1,
  status: 1,
});

maintenanceSchema.index({
  status: 1,
});

// Reported date sorting
maintenanceSchema.index({
  reportedDate: -1,
});

// Default list sorting
maintenanceSchema.index({
  createdAt: -1,
  _id: -1,
});

const Maintenance = mongoose.model<MaintenanceDocument>(
  "Maintenance",
  maintenanceSchema,
);

export default Maintenance;
