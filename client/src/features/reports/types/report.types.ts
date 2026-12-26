export type ReportStatus =
  | "Paid"
  | "Pending"
  | "Overdue";

export type ReportFilterStatus =
  | ReportStatus
  | "All";

export type ReportCategory =
  | "Plumbing"
  | "Electrical"
  | "Painting"
  | "Construction"
  | "Maintenance"
  | "Cleaning";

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

export interface MonthlyExpense {
  month: string;
  amount: number;
}

export interface ChartItem {
  name: string;
  value: number;
  color: string;
}

export interface ContractorPerformanceRecord {
  id: string;
  name: string;
  specialization: string;
  completedJobs: number;
  totalJobs: number;
  rating: number;
}

export interface ReportFilterValues {
  property: string;
  startDate: string;
  endDate: string;
  status: ReportFilterStatus;
}

export interface ReportSummary {
  totalExpenses: number;
  paidAmount: number;
  outstandingAmount: number;
  totalRecords: number;
}