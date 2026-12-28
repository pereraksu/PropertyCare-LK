import { useState } from "react";
import type { FormEvent } from "react";

import {
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  LogIn,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../api/auth.api";

export default function LoginPage() {
  const {
    login,
    loading,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const requestedPath = location.state?.from;

  const redirectPath =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//") &&
    !requestedPath.startsWith("/login")
      ? requestedPath
      : "/";

  if (loading) {
    return (
      <div className="flex justify-center p-10">

        <LoaderCircle
          size={35}
          className="animate-spin text-[#123B32]"
        />

      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">

      {/* Brand */}

      <div className="mb-7 text-center">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#123B32] text-white">

          <Building2 size={32} />

        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#123B32]">
          PropertyCare LK
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Property Management System
        </p>

      </div>

      {/* Heading */}

      <div className="mb-6 border-t border-slate-100 pt-6">

        <h2 className="text-xl font-bold text-[#123B32]">
          Welcome back
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Sign in to manage your properties.
        </p>

      </div>

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >

          <AlertCircle
            size={19}
            className="shrink-0"
          />

          {error}

        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Email */}

        <div>

          <label
            htmlFor="email"
            className="text-sm font-semibold text-slate-700"
          >
            Email Address
          </label>

          <div className="relative mt-2">

            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              disabled={submitting}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your email"
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm outline-none focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF]"
            />

          </div>

        </div>

        {/* Password */}

        <div>

          <label
            htmlFor="password"
            className="text-sm font-semibold text-slate-700"
          >
            Password
          </label>

          <div className="relative mt-2">

            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              required
              autoComplete="current-password"
              value={password}
              disabled={submitting}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-12 text-sm outline-none focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF]"
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            >

              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}

            </button>

          </div>

        </div>

        {/* Sign In */}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] py-3.5 text-sm font-semibold text-white transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-60"
        >

          {submitting ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Signing in...
            </>
          ) : (
            <>
              <LogIn size={18} />
              Sign In
            </>
          )}

        </button>

      </form>

      {/* Footer */}

      <footer className="mt-7 border-t border-slate-100 pt-5 text-center text-xs text-slate-400">

        Secure property management platform

        <p className="mt-2">
          © {new Date().getFullYear()} PropertyCare LK.
        </p>

      </footer>

    </div>
  );
}