import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import LoginPage from "../features/auth/pages/LoginPage";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";

import DashboardPage from "../features/dashboard/pages/DashboardPage";
import PropertiesPage from "../features/properties/pages/PropertiesPage";
import UnitsPage from "../features/units/pages/UnitPage";
import MaintenancePage from "../features/maintenance/pages/MaintenancePage";
import ContractorsPage from "../features/contractors/pages/ContractorsPage";
import QuotationsPage from "../features/quotations/pages/QuotationsPage";
import WorkOrdersPage from "../features/work-orders/pages/WorkOrdersPage";
import ExpensesPage from "../features/expenses/pages/ExpensesPage";
import ReportsPage from "../features/reports/pages/ReportsPage";
import NotificationsPage from "../features/notifications/pages/NotificationsPage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import UsersPage from "../features/users/pages/UsersPage";
import AdminRoute from "../features/users/components/AdminRoute";

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-center">

      <h1 className="text-7xl font-bold text-[#123B32]">
        404
      </h1>

      <p className="mt-4 text-lg font-semibold">
        Page Not Found
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-[#123B32] px-5 py-3 text-sm font-semibold text-white"
      >
        Go to Dashboard
      </Link>

    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Public Routes */}

        <Route element={<AuthLayout />}>

          <Route
            path="/login"
            element={<LoginPage />}
          />

        </Route>

        {/* Protected Routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<DashboardLayout />}>

            <Route
              path="/"
              element={<DashboardPage />}
            />

            <Route
              path="/dashboard"
              element={<Navigate to="/" replace />}
            />

            <Route
              path="/properties"
              element={<PropertiesPage />}
            />

            <Route
              path="/units"
              element={<UnitsPage />}
            />

            <Route
              path="/maintenance"
              element={<MaintenancePage />}
            />

            <Route
              path="/contractors"
              element={<ContractorsPage />}
            />

            <Route
              path="/quotations"
              element={<QuotationsPage />}
            />

            <Route
              path="/work-orders"
              element={<WorkOrdersPage />}
            />

            <Route
              path="/expenses"
              element={<ExpensesPage />}
            />

            <Route
              path="/reports"
              element={<ReportsPage />}
            />

            <Route
              path="/notifications"
              element={<NotificationsPage />}
            />

            <Route
              path="/settings"
              element={<SettingsPage />}
            />

            <Route element={<AdminRoute />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>

          </Route>

        </Route>

        {/* Not Found */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>

    </BrowserRouter>
  );
}
