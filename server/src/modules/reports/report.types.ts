import type {
  ExpenseCategory,
  PaymentStatus,
} from "../expenses/expense.types.js";

export type ReportStatus = PaymentStatus;

export interface FinancialReportQuery {
  propertyId?: string;
  dateFrom?: string;
  dateTo?: string;
  paymentStatus?: ReportStatus;
  page?: number;
  limit?: number;
}

export interface ReportRecord {
  id: string;
  title: string;
  propertyId: string;
  property: string;
  contractorId: string | null;
  contractor: string;
  category: ExpenseCategory;
  date: string;
  amount: number;
  status: ReportStatus;
}

export interface ReportSummary {
  totalExpenses: number;
  paidAmount: number;
  outstandingAmount: number;
  totalRecords: number;
  paidRecords: number;
  pendingRecords: number;
  overdueRecords: number;
}

export interface MonthlyExpense {
  month: string;
  amount: number;
}

export interface PaymentOverview {
  paymentCompletionRate: number;
  paidAmount: number;
  outstandingAmount: number;
}

export interface ChartItem {
  name: string;
  value: number;
  color: string;
}

export interface OccupancyOverview {
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  underMaintenanceUnits: number;
  occupancyRate: number;
}

export interface MaintenanceOverview {
  totalRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedRequests: number;
  completionRate: number;
}

export interface ContractorPerformanceRecord {
  id: string;
  name: string;
  specialization: string;
  completedJobs: number;
  totalJobs: number;
  rating: number;
}

export interface ReportPropertyOption {
  id: string;
  name: string;
}

export interface ReportPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FinancialReportResponse {
  records: ReportRecord[];
  summary: ReportSummary;
  monthlyExpenses: MonthlyExpense[];
  paymentOverview: PaymentOverview;
  properties: ReportPropertyOption[];
  pagination: ReportPagination;
  generatedAt: string;
}

export interface OperationalReportResponse {
  occupancy: OccupancyOverview;
  maintenance: MaintenanceOverview;
  occupancyChart: ChartItem[];
  maintenanceChart: ChartItem[];
  contractorPerformance: ContractorPerformanceRecord[];
  generatedAt: string;
}