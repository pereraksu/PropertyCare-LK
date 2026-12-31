import mongoose, {
  type PipelineStage,
} from "mongoose";

import Property from "../properties/property.model.js";
import Unit from "../units/unit.model.js";
import Maintenance from "../maintenance/maintenance.model.js";
import Contractor from "../contractors/contractor.model.js";
import WorkOrder from "../work-orders/workOrder.model.js";
import Expense from "../expenses/expense.model.js";

import type {
  FinancialReportQuery,
  FinancialReportResponse,
  OperationalReportResponse,
  ReportRecord,
  ReportSummary,
  MonthlyExpense,
  ChartItem,
  ContractorPerformanceRecord,
  ReportPropertyOption,
} from "./report.types.js";

/* ======================================================
   AGGREGATION TYPES
====================================================== */

interface FinancialSummaryResult {
  totalCents: number;
  paidCents: number;
  totalRecords: number;
  paidRecords: number;
  pendingRecords: number;
  overdueRecords: number;
}

interface MonthlyExpenseResult {
  month: string;
  cents: number;
}

interface FinancialAggregationResult {
  records: ReportRecord[];
  summary: FinancialSummaryResult[];
  monthlyExpenses: MonthlyExpenseResult[];
}

interface StatusCount {
  _id: string;
  count: number;
}

interface ContractorReportSource {
  id: string;
  name: string;
  specialization: string;
  rating: number;
}

interface ContractorJobCount {
  _id: mongoose.Types.ObjectId;
  totalJobs: number;
  completedJobs: number;
}

/* ======================================================
   DATE HELPERS
====================================================== */

function toDate(value: string): Date {
  return new Date(
    `${value}T00:00:00.000Z`,
  );
}

function getSriLankaToday(
  now: Date = new Date(),
): string {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  ).formatToParts(now);

  const year = parts.find(
    (part) => part.type === "year",
  )?.value;

  const month = parts.find(
    (part) => part.type === "month",
  )?.value;

  const day = parts.find(
    (part) => part.type === "day",
  )?.value;

  if (!year || !month || !day) {
    throw new Error(
      "Failed to calculate the current date.",
    );
  }

  return `${year}-${month}-${day}`;
}

/* ======================================================
   CALCULATION HELPERS
====================================================== */

function calculatePercentage(
  value: number,
  total: number,
): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round(
    (value / total) * 100,
  );
}

function centsToAmount(
  cents: number,
): number {
  return cents / 100;
}

function getStatusCount(
  records: StatusCount[],
  status: string,
): number {
  return (
    records.find(
      (record) => record._id === status,
    )?.count ?? 0
  );
}

function getTotalCount(
  records: StatusCount[],
): number {
  return records.reduce(
    (total, record) =>
      total + record.count,
    0,
  );
}

/* ======================================================
   BUILD FINANCIAL FILTER
====================================================== */

function buildFinancialFilter(
  query: FinancialReportQuery,
): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.propertyId) {
    filter.propertyId =
      new mongoose.Types.ObjectId(
        query.propertyId,
      );
  }

  if (query.dateFrom || query.dateTo) {
    const dateFilter: {
      $gte?: Date;
      $lt?: Date;
    } = {};

    if (query.dateFrom) {
      dateFilter.$gte = toDate(
        query.dateFrom,
      );
    }

    if (query.dateTo) {
      const nextDay = toDate(
        query.dateTo,
      );

      nextDay.setUTCDate(
        nextDay.getUTCDate() + 1,
      );

      dateFilter.$lt = nextDay;
    }

    filter.expenseDate = dateFilter;
  }

  return filter;
}

/* ======================================================
   GET PROPERTY FILTER OPTIONS
====================================================== */

async function getReportProperties(): Promise<
  ReportPropertyOption[]
> {
  return Property.aggregate<
    ReportPropertyOption
  >([
    {
      $sort: {
        name: 1,
        _id: 1,
      },
    },
    {
      $project: {
        _id: 0,

        id: {
          $toString: "$_id",
        },

        name: 1,
      },
    },
  ]);
}

/* ======================================================
   GET FINANCIAL REPORT
====================================================== */

export async function getFinancialReport(
  query: FinancialReportQuery,
): Promise<FinancialReportResponse> {
  const page = query.page ?? 1;

  const limit = query.limit ?? 20;

  const skip = (page - 1) * limit;

  const now = new Date();

  const today = toDate(
    getSriLankaToday(now),
  );

  const filter =
    buildFinancialFilter(query);

  const pipeline: PipelineStage[] = [
    {
      $match: filter,
    },

    /* Calculate actual payment status */

    {
      $set: {
        reportStatus: {
          $cond: [
            {
              $eq: [
                "$paymentStatus",
                "Paid",
              ],
            },

            "Paid",

            {
              $cond: [
                {
                  $and: [
                    {
                      $ne: [
                        {
                          $ifNull: [
                            "$dueDate",
                            null,
                          ],
                        },
                        null,
                      ],
                    },

                    {
                      $lt: [
                        "$dueDate",
                        today,
                      ],
                    },
                  ],
                },

                "Overdue",

                "Pending",
              ],
            },
          ],
        },

        amountCents: {
          $round: [
            {
              $multiply: [
                "$amount",
                100,
              ],
            },
            0,
          ],
        },
      },
    },
  ];

  /* Payment status filter */

  if (query.paymentStatus) {
    pipeline.push({
      $match: {
        reportStatus:
          query.paymentStatus,
      },
    });
  }

  /* Generate records and summaries */

  pipeline.push({
    $facet: {
      records: [
        {
          $sort: {
            expenseDate: -1,
            _id: -1,
          },
        },

        {
          $skip: skip,
        },

        {
          $limit: limit,
        },

        /* Property relationship */

        {
          $lookup: {
            from: Property.collection.name,

            localField: "propertyId",

            foreignField: "_id",

            as: "propertyDetails",
          },
        },

        /* Contractor relationship */

        {
          $lookup: {
            from: Contractor.collection.name,

            localField: "contractorId",

            foreignField: "_id",

            as: "contractorDetails",
          },
        },

        /* Format report records */

        {
          $project: {
            _id: 0,

            id: {
              $toString: "$_id",
            },

            title: 1,

            propertyId: {
              $toString: "$propertyId",
            },

            property: {
              $ifNull: [
                {
                  $arrayElemAt: [
                    "$propertyDetails.name",
                    0,
                  ],
                },
                "Unknown Property",
              ],
            },

            contractorId: {
              $ifNull: [
                {
                  $toString: "$contractorId",
                },
                null,
              ],
            },

            contractor: {
              $ifNull: [
                {
                  $arrayElemAt: [
                    "$contractorDetails.name",
                    0,
                  ],
                },
                "",
              ],
            },

            category: 1,

            date: {
              $dateToString: {
                format: "%Y-%m-%d",

                date: "$expenseDate",

                timezone: "UTC",
              },
            },

            amount: 1,

            status: "$reportStatus",
          },
        },
      ],

      /* Financial summary */

      summary: [
        {
          $group: {
            _id: null,

            totalCents: {
              $sum: "$amountCents",
            },

            paidCents: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$reportStatus",
                      "Paid",
                    ],
                  },
                  "$amountCents",
                  0,
                ],
              },
            },

            totalRecords: {
              $sum: 1,
            },

            paidRecords: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$reportStatus",
                      "Paid",
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            pendingRecords: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$reportStatus",
                      "Pending",
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            overdueRecords: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$reportStatus",
                      "Overdue",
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
      ],

      /* Monthly expense chart */

      monthlyExpenses: [
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",

                date: "$expenseDate",

                timezone: "UTC",
              },
            },

            cents: {
              $sum: "$amountCents",
            },
          },
        },

        {
          $sort: {
            _id: 1,
          },
        },

        {
          $project: {
            _id: 0,

            month: "$_id",

            cents: 1,
          },
        },
      ],
    },
  });

  /* Execute database operations */

  const [
    aggregationResults,
    properties,
  ] = await Promise.all([
    Expense.aggregate<
      FinancialAggregationResult
    >(pipeline),

    getReportProperties(),
  ]);

  const result =
    aggregationResults[0];

  const totals =
    result?.summary[0] ?? {
      totalCents: 0,
      paidCents: 0,
      totalRecords: 0,
      paidRecords: 0,
      pendingRecords: 0,
      overdueRecords: 0,
    };

  /* Calculate financial summary */

  const summary: ReportSummary = {
    totalExpenses: centsToAmount(
      totals.totalCents,
    ),

    paidAmount: centsToAmount(
      totals.paidCents,
    ),

    outstandingAmount: centsToAmount(
      totals.totalCents -
        totals.paidCents,
    ),

    totalRecords:
      totals.totalRecords,

    paidRecords:
      totals.paidRecords,

    pendingRecords:
      totals.pendingRecords,

    overdueRecords:
      totals.overdueRecords,
  };

  /* Format monthly expenses */

  const monthlyExpenses: MonthlyExpense[] =
    (
      result?.monthlyExpenses ?? []
    ).map((item) => ({
      month: item.month,

      amount: centsToAmount(
        item.cents,
      ),
    }));

  /* Return financial report */

  return {
    records:
      result?.records ?? [],

    summary,

    monthlyExpenses,

    paymentOverview: {
      paymentCompletionRate:
        calculatePercentage(
          totals.paidCents,
          totals.totalCents,
        ),

      paidAmount:
        summary.paidAmount,

      outstandingAmount:
        summary.outstandingAmount,
    },

    properties,

    pagination: {
      page,

      limit,

      total:
        totals.totalRecords,

      totalPages: Math.ceil(
        totals.totalRecords / limit,
      ),
    },

    generatedAt:
      now.toISOString(),
  };
}

/* ======================================================
   GET CONTRACTOR PERFORMANCE
====================================================== */

async function getContractorPerformance(): Promise<
  ContractorPerformanceRecord[]
> {
  const [
    contractors,
    jobCounts,
  ] = await Promise.all([
    Contractor.aggregate<
      ContractorReportSource
    >([
      {
        $project: {
          _id: 0,

          id: {
            $toString: "$_id",
          },

          name: 1,

          specialization: 1,

          rating: 1,
        },
      },
    ]),

    WorkOrder.aggregate<
      ContractorJobCount
    >([
      {
        $match: {
          contractorId: {
            $type: "objectId",
          },

          status: {
            $ne: "Cancelled",
          },
        },
      },

      {
        $group: {
          _id: "$contractorId",

          totalJobs: {
            $sum: 1,
          },

          completedJobs: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "Completed",
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const jobMap = new Map(
    jobCounts.map((item) => [
      item._id.toString(),
      item,
    ]),
  );

  return contractors
    .map((contractor) => {
      const jobs = jobMap.get(
        contractor.id,
      );

      return {
        id: contractor.id,

        name: contractor.name,

        specialization:
          contractor.specialization,

        completedJobs:
          jobs?.completedJobs ?? 0,

        totalJobs:
          jobs?.totalJobs ?? 0,

        rating:
          contractor.rating,
      };
    })
    .sort(
      (a, b) =>
        b.rating - a.rating ||
        b.completedJobs -
          a.completedJobs ||
        a.name.localeCompare(b.name),
    );
}

/* ======================================================
   GET OPERATIONAL REPORT
====================================================== */

export async function getOperationalReport(): Promise<
  OperationalReportResponse
> {
  const [
    unitCounts,
    maintenanceCounts,
    contractorPerformance,
  ] = await Promise.all([
    Unit.aggregate<StatusCount>([
      {
        $group: {
          _id: "$status",

          count: {
            $sum: 1,
          },
        },
      },
    ]),

    Maintenance.aggregate<
      StatusCount
    >([
      {
        $group: {
          _id: "$status",

          count: {
            $sum: 1,
          },
        },
      },
    ]),

    getContractorPerformance(),
  ]);

  /* Unit occupancy statistics */

  const totalUnits =
    getTotalCount(unitCounts);

  const occupiedUnits =
    getStatusCount(
      unitCounts,
      "Occupied",
    );

  const vacantUnits =
    getStatusCount(
      unitCounts,
      "Vacant",
    );

  const underMaintenanceUnits =
    getStatusCount(
      unitCounts,
      "Maintenance",
    );

  const occupancyRate =
    calculatePercentage(
      occupiedUnits,
      totalUnits,
    );

  /* Maintenance statistics */

  const totalRequests =
    getTotalCount(
      maintenanceCounts,
    );

  const pendingRequests =
    getStatusCount(
      maintenanceCounts,
      "Pending",
    );

  const inProgressRequests =
    getStatusCount(
      maintenanceCounts,
      "In Progress",
    );

  const completedRequests =
    getStatusCount(
      maintenanceCounts,
      "Completed",
    );

  const completionRate =
    calculatePercentage(
      completedRequests,
      totalRequests,
    );

  /* Occupancy chart */

  const occupancyChart: ChartItem[] = [
    {
      name: "Occupied",

      value: occupiedUnits,

      color: "#1D6B55",
    },

    {
      name: "Vacant",

      value: vacantUnits,

      color: "#3B82F6",
    },

    {
      name: "Under Maintenance",

      value: underMaintenanceUnits,

      color: "#F59E0B",
    },
  ];

  /* Maintenance chart */

  const maintenanceChart: ChartItem[] = [
    {
      name: "Pending",

      value: pendingRequests,

      color: "#F59E0B",
    },

    {
      name: "In Progress",

      value: inProgressRequests,

      color: "#3B82F6",
    },

    {
      name: "Completed",

      value: completedRequests,

      color: "#1D6B55",
    },
  ];

  /* Return operational report */

  return {
    occupancy: {
      totalUnits,

      occupiedUnits,

      vacantUnits,

      underMaintenanceUnits,

      occupancyRate,
    },

    maintenance: {
      totalRequests,

      pendingRequests,

      inProgressRequests,

      completedRequests,

      completionRate,
    },

    occupancyChart,

    maintenanceChart,

    contractorPerformance,

    generatedAt:
      new Date().toISOString(),
  };
}