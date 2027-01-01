import mongoose, { type PipelineStage } from "mongoose";

import Property from "../properties/property.model.js";
import Unit from "../units/unit.model.js";
import Maintenance from "../maintenance/maintenance.model.js";
import Contractor from "../contractors/contractor.model.js";
import WorkOrder from "../work-orders/workOrder.model.js";
import Quotation from "../quotations/quotation.model.js";
import Expense from "../expenses/expense.model.js";
import Notification from "../notifications/notification.model.js";

import type { UserRole } from "../auth/auth.types.js";

import type {
  DashboardPortfolio,
  DashboardMaintenance,
  DashboardContractors,
  DashboardWorkOrders,
  DashboardQuotations,
  DashboardFinancialOverview,
  DashboardMonthlyExpense,
  DashboardActivity,
  DashboardOverviewResponse,
} from "./dashboard.types.js";

/* ======================================================
   AGGREGATION TYPES
====================================================== */

interface StatusCount {
  _id: string;
  count: number;
}

interface ExpenseMonthResult {
  _id: string;
  totalCents: number;
  paidCents: number;
  overdueCents: number;
  totalRecords: number;
  paidRecords: number;
  pendingRecords: number;
  overdueRecords: number;
}

/* ======================================================
   CONSTANTS
====================================================== */

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr",
  "May", "Jun", "Jul", "Aug",
  "Sep", "Oct", "Nov", "Dec",
];

const STATUS_PIPELINE: PipelineStage[] = [
  {
    $group: {
      _id: "$status",
      count: { $sum: 1 },
    },
  },
];

/* ======================================================
   DATE HELPERS
====================================================== */

function getSriLankaToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find(p => p.type === "year")?.value;
  const month = parts.find(p => p.type === "month")?.value;
  const day = parts.find(p => p.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Failed to calculate the current date.");
  }

  return `${year}-${month}-${day}`;
}

/* ======================================================
   CALCULATION HELPERS
====================================================== */

function getCount(
  records: StatusCount[],
  status: string,
): number {
  return records.find(
    record => record._id === status,
  )?.count ?? 0;
}

function getTotal(records: StatusCount[]): number {
  return records.reduce(
    (total, record) => total + record.count,
    0,
  );
}

function percentage(value: number, total: number): number {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}

function centsToAmount(cents: number): number {
  return cents / 100;
}

/* ======================================================
   PROPERTY PORTFOLIO
====================================================== */

async function getPortfolio(): Promise<DashboardPortfolio> {
  const [totalProperties, units] = await Promise.all([
    Property.countDocuments(),
    Unit.aggregate<StatusCount>(STATUS_PIPELINE),
  ]);

  const totalUnits = getTotal(units);
  const occupiedUnits = getCount(units, "Occupied");

  return {
    totalProperties,
    totalUnits,
    occupiedUnits,
    vacantUnits: getCount(units, "Vacant"),
    underMaintenanceUnits: getCount(units, "Maintenance"),
    occupancyRate: percentage(occupiedUnits, totalUnits),
  };
}

/* ======================================================
   MAINTENANCE OVERVIEW
====================================================== */

async function getMaintenance(): Promise<DashboardMaintenance> {
  const records =
    await Maintenance.aggregate<StatusCount>(STATUS_PIPELINE);

  const totalRequests = getTotal(records);
  const completedRequests = getCount(records, "Completed");

  return {
    totalRequests,
    pendingRequests: getCount(records, "Pending"),
    inProgressRequests: getCount(records, "In Progress"),
    completedRequests,
    completionRate: percentage(
      completedRequests,
      totalRequests,
    ),
  };
}

/* ======================================================
   CONTRACTOR OVERVIEW
====================================================== */

async function getContractors(): Promise<DashboardContractors> {
  const records =
    await Contractor.aggregate<StatusCount>(STATUS_PIPELINE);

  const available = getCount(records, "Available");
  const busy = getCount(records, "Busy");

  return {
    totalContractors: getTotal(records),
    activeContractors: available + busy,
    availableContractors: available,
    busyContractors: busy,
    inactiveContractors: getCount(records, "Inactive"),
  };
}

/* ======================================================
   WORK ORDER OVERVIEW
====================================================== */

async function getWorkOrders(): Promise<DashboardWorkOrders> {
  const records =
    await WorkOrder.aggregate<StatusCount>(STATUS_PIPELINE);

  const pending = getCount(records, "Pending");
  const inProgress = getCount(records, "In Progress");

  return {
    totalWorkOrders: getTotal(records),
    activeWorkOrders: pending + inProgress,
    pendingWorkOrders: pending,
    inProgressWorkOrders: inProgress,
    completedWorkOrders: getCount(records, "Completed"),
    cancelledWorkOrders: getCount(records, "Cancelled"),
  };
}

/* ======================================================
   QUOTATION OVERVIEW
====================================================== */

async function getQuotations(): Promise<DashboardQuotations> {
  const records =
    await Quotation.aggregate<StatusCount>(STATUS_PIPELINE);

  return {
    totalQuotations: getTotal(records),
    pendingQuotations: getCount(records, "Pending"),
    approvedQuotations: getCount(records, "Approved"),
    rejectedQuotations: getCount(records, "Rejected"),
  };
}

/* ======================================================
   FINANCIAL OVERVIEW
====================================================== */

async function getFinancialOverview(
  currentDate: string,
): Promise<DashboardFinancialOverview> {
  const today = new Date(
    `${currentDate}T00:00:00.000Z`,
  );

  const year = today.getUTCFullYear();

  const month = today.getUTCMonth();

  const currentMonthKey = currentDate.slice(0, 7);

  const previousMonthKey = new Date(
    Date.UTC(year, month - 1, 1),
  ).toISOString().slice(0, 7);

  const records = await Expense.aggregate<ExpenseMonthResult>([
    {
      $set: {
        amountCents: {
          $round: [
            { $multiply: ["$amount", 100] },
            0,
          ],
        },

        calculatedStatus: {
          $cond: [
            { $eq: ["$paymentStatus", "Paid"] },
            "Paid",
            {
              $cond: [
                {
                  $and: [
                    {
                      $ne: [
                        { $ifNull: ["$dueDate", null] },
                        null,
                      ],
                    },
                    { $lt: ["$dueDate", today] },
                  ],
                },
                "Overdue",
                "Pending",
              ],
            },
          ],
        },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: "$expenseDate",
            timezone: "UTC",
          },
        },

        totalCents: { $sum: "$amountCents" },

        totalRecords: { $sum: 1 },

        paidCents: {
          $sum: {
            $cond: [
              { $eq: ["$calculatedStatus", "Paid"] },
              "$amountCents",
              0,
            ],
          },
        },

        overdueCents: {
          $sum: {
            $cond: [
              { $eq: ["$calculatedStatus", "Overdue"] },
              "$amountCents",
              0,
            ],
          },
        },

        paidRecords: {
          $sum: {
            $cond: [
              { $eq: ["$calculatedStatus", "Paid"] },
              1,
              0,
            ],
          },
        },

        pendingRecords: {
          $sum: {
            $cond: [
              { $eq: ["$calculatedStatus", "Pending"] },
              1,
              0,
            ],
          },
        },

        overdueRecords: {
          $sum: {
            $cond: [
              { $eq: ["$calculatedStatus", "Overdue"] },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const totals = records.reduce(
    (result, record) => ({
      totalCents: result.totalCents + record.totalCents,
      paidCents: result.paidCents + record.paidCents,
      overdueCents: result.overdueCents + record.overdueCents,

      totalRecords:
        result.totalRecords + record.totalRecords,

      paidRecords:
        result.paidRecords + record.paidRecords,

      pendingRecords:
        result.pendingRecords + record.pendingRecords,

      overdueRecords:
        result.overdueRecords + record.overdueRecords,
    }),

    {
      totalCents: 0,
      paidCents: 0,
      overdueCents: 0,
      totalRecords: 0,
      paidRecords: 0,
      pendingRecords: 0,
      overdueRecords: 0,
    },
  );

  const monthlyTotals = new Map(
    records.map(record => [
      record._id,
      record.totalCents,
    ]),
  );

  const currentMonthCents =
    monthlyTotals.get(currentMonthKey) ?? 0;

  const previousMonthCents =
    monthlyTotals.get(previousMonthKey) ?? 0;

  const monthlyChangePercentage =
    previousMonthCents > 0
      ? Math.round(
          (
            (currentMonthCents - previousMonthCents) /
            previousMonthCents
          ) * 10000,
        ) / 100
      : null;

  const monthlyExpenses: DashboardMonthlyExpense[] =
    MONTH_NAMES.map((name, index) => {
      const monthNumber = index + 1;

      const key =
        `${year}-${String(monthNumber).padStart(2, "0")}`;

      return {
        month: name,
        monthNumber,
        amount: centsToAmount(
          monthlyTotals.get(key) ?? 0,
        ),
      };
    });

  const currentYearCents = records
    .filter(record => record._id.startsWith(`${year}-`))
    .reduce(
      (sum, record) => sum + record.totalCents,
      0,
    );

  return {
    totalExpenses: centsToAmount(totals.totalCents),

    currentMonthExpenses:
      centsToAmount(currentMonthCents),

    previousMonthExpenses:
      centsToAmount(previousMonthCents),

    monthlyChangePercentage,

    totalPaidAmount:
      centsToAmount(totals.paidCents),

    outstandingAmount:
      centsToAmount(totals.totalCents - totals.paidCents),

    overdueAmount:
      centsToAmount(totals.overdueCents),

    totalExpenseRecords: totals.totalRecords,

    paidExpenseRecords: totals.paidRecords,

    pendingExpenseRecords: totals.pendingRecords,

    overdueExpenseRecords: totals.overdueRecords,

    currentYearExpenses:
      centsToAmount(currentYearCents),

    monthlyExpenses,
  };
}

/* ======================================================
   RECENT USER ACTIVITIES
====================================================== */

async function getRecentActivities(
  userId: string,
): Promise<DashboardActivity[]> {
  const notifications = await Notification.find({
    recipientId: new mongoose.Types.ObjectId(userId),
  })
    .select("_id title message category priority status createdAt")
    .sort({ createdAt: -1, _id: -1 })
    .limit(5);

  return notifications.map(notification => ({
    id: notification._id.toString(),
    title: notification.title,
    message: notification.message,
    category: notification.category,
    priority: notification.priority,
    status: notification.status,
    createdAt: notification.createdAt.toISOString(),
  }));
}

/* ======================================================
   DASHBOARD OVERVIEW
====================================================== */

export async function getDashboardOverview(
  userId: string,
  role: UserRole,
): Promise<DashboardOverviewResponse> {
  const now = new Date();

  const currentDate = getSriLankaToday(now);

  const currentYear = Number(currentDate.slice(0, 4));

  const canViewFinancialOverview =
    role === "admin" || role === "manager";

  const [
    portfolio,
    maintenance,
    contractors,
    workOrders,
    quotations,
    financial,
    recentActivities,
    unreadNotifications,
  ] = await Promise.all([
    getPortfolio(),

    getMaintenance(),

    getContractors(),

    getWorkOrders(),

    getQuotations(),

    canViewFinancialOverview
      ? getFinancialOverview(currentDate)
      : Promise.resolve(null),

    getRecentActivities(userId),

    Notification.countDocuments({
      recipientId: new mongoose.Types.ObjectId(userId),
      status: "Unread",
    }),
  ]);

  return {
    role,

    currentDate,

    currentYear,

    portfolio,

    maintenance,

    contractors,

    workOrders,

    quotations,

    financial,

    recentActivities,

    unreadNotifications,

    permissions: {
      canViewFinancialOverview,
    },

    generatedAt: new Date().toISOString(),
  };
}
