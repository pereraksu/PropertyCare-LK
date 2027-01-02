import { lazy } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";

import ProtectedRoute from "../features/auth/components/ProtectedRoute";

import AdminRoute from "../features/users/components/AdminRoute";

import {
  RouteLoadBoundary,
  PageLoadOutlet,
} from "./RouteLoadBoundary";

const DashboardLayout = lazy(() => import("../layouts/DashboardLayout"));
const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const DashboardPage = lazy(() => import("../features/dashboard/pages/DashboardPage"));
const PropertiesPage = lazy(() => import("../features/properties/pages/PropertiesPage"));
const UnitsPage = lazy(() => import("../features/units/pages/UnitPage"));
const MaintenancePage = lazy(() => import("../features/maintenance/pages/MaintenancePage"));
const ContractorsPage = lazy(() => import("../features/contractors/pages/ContractorsPage"));
const QuotationsPage = lazy(() => import("../features/quotations/pages/QuotationsPage"));
const WorkOrdersPage = lazy(() => import("../features/work-orders/pages/WorkOrdersPage"));
const ExpensesPage = lazy(() => import("../features/expenses/pages/ExpensesPage"));
const ReportsPage = lazy(() => import("../features/reports/pages/ReportsPage"));
const NotificationsPage = lazy(() => import("../features/notifications/pages/NotificationsPage"));
const SettingsPage = lazy(() => import("../features/settings/pages/SettingsPage"));
const UsersPage = lazy(() => import("../features/users/pages/UsersPage"));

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
            element={
              <RouteLoadBoundary>
                <LoginPage />
              </RouteLoadBoundary>
            }
          />

        </Route>

        {/* Protected Routes */}

        <Route element={<ProtectedRoute />}>

          <Route
            element={
              <RouteLoadBoundary fullScreen>
                <DashboardLayout />
              </RouteLoadBoundary>
            }
          >
            {/* Keep the dashboard shell mounted while a page chunk loads. */}
            <Route element={<PageLoadOutlet />}>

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
