import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute() {
  const {
    loading,
    isAuthenticated,
    error,
    refreshUser,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F7F9F8]">

        <LoaderCircle
          size={38}
          className="animate-spin text-[#123B32]"
        />

        <p className="text-sm font-medium text-slate-500">
          Checking your session...
        </p>

      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9F8] p-5">

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <AlertCircle
            size={40}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-xl font-bold text-[#123B32]">
            Unable to verify session
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void refreshUser()}
            className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

        </div>

      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname +
            location.search +
            location.hash,
        }}
      />
    );
  }

  return <Outlet />;
}