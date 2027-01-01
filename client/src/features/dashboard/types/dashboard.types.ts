export type UserRole = "admin" | "manager" | "staff";
export type NotificationCategory =
  | "Property" | "Maintenance" | "Contractor" | "Quotation"
  | "Work Order" | "Expense" | "System";
export type NotificationPriority = "Low" | "Medium" | "High" | "Urgent";
export type NotificationStatus = "Read" | "Unread";

/* PROPERTY PORTFOLIO */

export interface DashboardPortfolio {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  underMaintenanceUnits: number;
  occupancyRate: number;
}

/* MAINTENANCE OVERVIEW */

export interface DashboardMaintenance {
  totalRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedRequests: number;
  completionRate: number;
}

/* CONTRACTOR OVERVIEW */

export interface DashboardContractors {
  totalContractors: number;
  activeContractors: number;
  availableContractors: number;
  busyContractors: number;
  inactiveContractors: number;
}

/* WORK ORDER OVERVIEW */

export interface DashboardWorkOrders {
  totalWorkOrders: number;
  activeWorkOrders: number;
  pendingWorkOrders: number;
  inProgressWorkOrders: number;
  completedWorkOrders: number;
  cancelledWorkOrders: number;
}

/* QUOTATION OVERVIEW */

export interface DashboardQuotations {
  totalQuotations: number;
  pendingQuotations: number;
  approvedQuotations: number;
  rejectedQuotations: number;
}

/* MONTHLY EXPENSE CHART */

export interface DashboardMonthlyExpense {
  month: string;
  monthNumber: number;
  amount: number;
}

/* FINANCIAL OVERVIEW */

export interface DashboardFinancialOverview {
  totalExpenses: number;
  currentMonthExpenses: number;
  previousMonthExpenses: number;
  monthlyChangePercentage: number | null;
  totalPaidAmount: number;
  outstandingAmount: number;
  overdueAmount: number;
  totalExpenseRecords: number;
  paidExpenseRecords: number;
  pendingExpenseRecords: number;
  overdueExpenseRecords: number;
  currentYearExpenses: number;
  monthlyExpenses: DashboardMonthlyExpense[];
}

/* RECENT ACTIVITIES */

export interface DashboardActivity {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdAt: string;
}

/* DASHBOARD PERMISSIONS */

export interface DashboardPermissions {
  canViewFinancialOverview: boolean;
}

/* DASHBOARD API RESPONSE */

export interface DashboardOverviewResponse {
  role: UserRole;
  currentDate: string;
  currentYear: number;
  portfolio: DashboardPortfolio;
  maintenance: DashboardMaintenance;
  contractors: DashboardContractors;
  workOrders: DashboardWorkOrders;
  quotations: DashboardQuotations;
  financial: DashboardFinancialOverview | null;
  recentActivities: DashboardActivity[];
  unreadNotifications: number;
  permissions: DashboardPermissions;
  generatedAt: string;
}
