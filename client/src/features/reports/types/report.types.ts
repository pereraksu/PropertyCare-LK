/* ======================================================
   REPORT STATUS
====================================================== */

export type ReportStatus =
  | "Paid"
  | "Pending"
  | "Overdue";

export type ReportFilterStatus =
  | ReportStatus
  | "All";


/* ======================================================
   REPORT CATEGORY
====================================================== */

export type ReportCategory =
  | "Maintenance"
  | "Electrical"
  | "Plumbing"
  | "Cleaning"
  | "Painting"
  | "Utilities"
  | "Construction"
  | "Other";


/* ======================================================
   REPORT RECORD
====================================================== */

export interface ReportRecord {
  id: string;

  title: string;

  property: string;

  contractor: string;

  category: ReportCategory;

  date: string;

  amount: number;

  status: ReportStatus;
}


/* ======================================================
   FINANCIAL API RECORD
====================================================== */

export interface FinancialReportRecord
  extends ReportRecord {
  propertyId: string;

  contractorId: string | null;
}


/* ======================================================
   MONTHLY EXPENSE
====================================================== */

export interface MonthlyExpense {
  month: string;

  amount: number;
}


/* ======================================================
   CHART ITEM
====================================================== */

export interface ChartItem {
  name: string;

  value: number;

  color: string;
}


/* ======================================================
   CONTRACTOR PERFORMANCE
====================================================== */

export interface ContractorPerformanceRecord {
  id: string;

  name: string;

  specialization: string;

  completedJobs: number;

  totalJobs: number;

  rating: number;
}


/* ======================================================
   REPORT FILTER VALUES
====================================================== */

export interface ReportFilterValues {
  property: string;

  startDate: string;

  endDate: string;

  status: ReportFilterStatus;
}


/* ======================================================
   REPORT SUMMARY
====================================================== */

export interface ReportSummary {
  totalExpenses: number;

  paidAmount: number;

  outstandingAmount: number;

  totalRecords: number;
}


/* ======================================================
   FINANCIAL REPORT SUMMARY
====================================================== */

export interface FinancialReportSummary
  extends ReportSummary {
  paidRecords: number;

  pendingRecords: number;

  overdueRecords: number;
}


/* ======================================================
   FINANCIAL REPORT QUERY
====================================================== */

export interface FinancialReportQuery {
  propertyId?: string;

  dateFrom?: string;

  dateTo?: string;

  paymentStatus?: ReportStatus;

  page?: number;

  limit?: number;
}


/* ======================================================
   PAYMENT OVERVIEW
====================================================== */

export interface PaymentOverview {
  paymentCompletionRate: number;

  paidAmount: number;

  outstandingAmount: number;
}


/* ======================================================
   OCCUPANCY OVERVIEW
====================================================== */

export interface OccupancyOverview {
  totalUnits: number;

  occupiedUnits: number;

  vacantUnits: number;

  underMaintenanceUnits: number;

  occupancyRate: number;
}


/* ======================================================
   MAINTENANCE OVERVIEW
====================================================== */

export interface MaintenanceOverview {
  totalRequests: number;

  pendingRequests: number;

  inProgressRequests: number;

  completedRequests: number;

  completionRate: number;
}


/* ======================================================
   PROPERTY OPTIONS
====================================================== */

export interface ReportPropertyOption {
  id: string;

  name: string;
}


/* ======================================================
   REPORT PAGINATION
====================================================== */

export interface ReportPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}


/* ======================================================
   FINANCIAL REPORT RESPONSE
====================================================== */

export interface FinancialReportResponse {
  records: FinancialReportRecord[];

  summary: FinancialReportSummary;

  monthlyExpenses: MonthlyExpense[];

  paymentOverview: PaymentOverview;

  properties: ReportPropertyOption[];

  pagination: ReportPagination;

  generatedAt: string;
}


/* ======================================================
   OPERATIONAL REPORT RESPONSE
====================================================== */

export interface OperationalReportResponse {
  occupancy: OccupancyOverview;

  maintenance: MaintenanceOverview;

  occupancyChart: ChartItem[];

  maintenanceChart: ChartItem[];

  contractorPerformance:
    ContractorPerformanceRecord[];

  generatedAt: string;
}