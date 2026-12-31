import {
  useQuery,
} from "@tanstack/react-query";

import {
  isAxiosError,
} from "axios";

import { useAuth } from "../../auth/hooks/useAuth";

import {
  getFinancialReport,
  getOperationalReport,
} from "../api/report.api";

import type {
  ReportFilterValues,
  FinancialReportQuery,
  FinancialReportRecord,
} from "../types/report.types";


/* ======================================================
   QUERY CONFIGURATION
====================================================== */

const REPORTS_QUERY_KEY = [
  "reports",
] as const;

const DEFAULT_PAGE = 1;

const DEFAULT_LIMIT = 20;

const EXPORT_PAGE_LIMIT = 100;


/* ======================================================
   ERROR MESSAGE HANDLER
====================================================== */

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (
    isAxiosError<{ message?: string }>(
      error,
    )
  ) {
    return (
      error.response?.data?.message ||
      error.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}


/* ======================================================
   DATE RANGE VALIDATION
====================================================== */

function hasInvalidDateRange(
  filters: ReportFilterValues,
): boolean {
  return (
    filters.startDate !== "" &&
    filters.endDate !== "" &&
    filters.startDate > filters.endDate
  );
}


/* ======================================================
   BUILD FINANCIAL QUERY
====================================================== */

function buildFinancialQuery(
  filters: ReportFilterValues,

  page: number,

  limit: number,
): FinancialReportQuery {
  const query: FinancialReportQuery = {
    page,
    limit,
  };

  if (
    filters.property &&
    filters.property !== "All"
  ) {
    query.propertyId =
      filters.property;
  }

  if (filters.startDate) {
    query.dateFrom =
      filters.startDate;
  }

  if (filters.endDate) {
    query.dateTo =
      filters.endDate;
  }

  if (filters.status !== "All") {
    query.paymentStatus =
      filters.status;
  }

  return query;
}


/* ======================================================
   FETCH ALL FILTERED RECORDS FOR CSV EXPORT
====================================================== */

export async function fetchAllFinancialReportRecords(
  filters: ReportFilterValues,

  signal?: AbortSignal,
): Promise<FinancialReportRecord[]> {
  if (hasInvalidDateRange(filters)) {
    throw new Error(
      "Start date cannot be after the end date.",
    );
  }

  const firstPage =
    await getFinancialReport(
      buildFinancialQuery(
        filters,
        1,
        EXPORT_PAGE_LIMIT,
      ),
      signal,
    );

  const records = [
    ...firstPage.records,
  ];

  const totalPages =
    firstPage.pagination.totalPages;

  const expectedTotal =
    firstPage.pagination.total;

  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {
    const result =
      await getFinancialReport(
        buildFinancialQuery(
          filters,
          page,
          EXPORT_PAGE_LIMIT,
        ),
        signal,
      );

    if (
      result.pagination.total !==
        expectedTotal ||
      result.pagination.totalPages !==
        totalPages
    ) {
      throw new Error(
        "Report data changed during export. Please try again.",
      );
    }

    records.push(
      ...result.records,
    );
  }

  const uniqueIds = new Set(
    records.map(
      (record) => record.id,
    ),
  );

  if (
    records.length !== expectedTotal ||
    uniqueIds.size !== records.length
  ) {
    throw new Error(
      "Unable to export a complete report. Please refresh and try again.",
    );
  }

  return records;
}


/* ======================================================
   REPORTS CUSTOM HOOK
====================================================== */

export function useReports(
  filters: ReportFilterValues,

  page = DEFAULT_PAGE,

  limit = DEFAULT_LIMIT,
) {
  const { user } = useAuth();
  const role = user?.role;
  const canViewOperational = Boolean(user?.isActive) &&
    (role === "admin" || role === "manager" || role === "staff");
  const canViewFinancial = canViewOperational &&
    (role === "admin" || role === "manager");

  // Separate cached report data by account and role.
  const scope = { userId: user?.id ?? null, role: role ?? null };

  const invalidDateRange =
    canViewFinancial && hasInvalidDateRange(filters);

  const financialParams =
    buildFinancialQuery(
      filters,
      page,
      limit,
    );


  /* ====================================================
     FINANCIAL REPORT QUERY
  ==================================================== */

  const financialQuery = useQuery({
    queryKey: [
      ...REPORTS_QUERY_KEY,
      "financial",
      scope,
      financialParams,
    ],

    queryFn: ({ signal }) =>
      getFinancialReport(
        financialParams,
        signal,
      ),

    enabled: canViewFinancial && !invalidDateRange,

    staleTime: 30_000,

    retry: (failureCount, error) => {
      if (isAxiosError(error) &&
          (error.response?.status === 401 || error.response?.status === 403)) {
        return false;
      }
      return failureCount < 1;
    },

    refetchOnWindowFocus: true,
  });


  /* ====================================================
     OPERATIONAL REPORT QUERY
  ==================================================== */

  const operationalQuery = useQuery({
    queryKey: [
      ...REPORTS_QUERY_KEY,
      "operational",
      scope,
    ],

    queryFn: ({ signal }) =>
      getOperationalReport(signal),

    enabled: canViewOperational,

    staleTime: 30_000,

    retry: (failureCount, error) => {
      if (isAxiosError(error) &&
          (error.response?.status === 401 || error.response?.status === 403)) {
        return false;
      }
      return failureCount < 1;
    },

    refetchOnWindowFocus: true,
  });


  /* ====================================================
     LOADING STATES
  ==================================================== */

  const financialLoading =
    canViewFinancial && !invalidDateRange &&
    financialQuery.isLoading;

  const operationalLoading =
    canViewOperational && operationalQuery.isLoading;

  const fetching =
    (canViewFinancial && !invalidDateRange && financialQuery.isFetching) ||
    (canViewOperational && operationalQuery.isFetching);


  /* ====================================================
     ERROR STATES
  ==================================================== */

  const financialError =
    !canViewFinancial ? null : invalidDateRange
      ? "Start date cannot be after the end date."
      : financialQuery.error
        ? getErrorMessage(
            financialQuery.error,
            "Failed to load financial report.",
          )
        : null;

  const operationalError =
    canViewOperational && operationalQuery.error
      ? getErrorMessage(
          operationalQuery.error,
          "Failed to load operational report.",
        )
      : null;


  /* ====================================================
     REFRESH REPORTS
  ==================================================== */

  async function refreshReports(): Promise<void> {
    if (!canViewOperational) return;

    // refetch() can run disabled queries; explicitly guard the financial call.
    if (!canViewFinancial || invalidDateRange) {
      await operationalQuery.refetch();
      return;
    }

    await Promise.all([
      financialQuery.refetch(),
      operationalQuery.refetch(),
    ]);
  }


  /* ====================================================
     PUBLIC HOOK INTERFACE
  ==================================================== */

  return {
    canViewFinancial,
    canViewOperational,
    financialReport:
      !canViewFinancial || invalidDateRange
        ? undefined
        : financialQuery.data,

    operationalReport:
      canViewOperational ? operationalQuery.data : undefined,

    financialLoading,

    operationalLoading,

    loading:
      financialLoading ||
      operationalLoading,

    fetching,

    financialError,

    operationalError,

    invalidDateRange,

    refreshReports,
  };
}
