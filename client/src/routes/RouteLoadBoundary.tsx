import { Component, Suspense, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";

interface BoundaryProps {
  children: ReactNode;
  fullScreen?: boolean;
}

function loadingClass(fullScreen = false) {
  return fullScreen
    ? "flex min-h-screen items-center justify-center bg-[#F7F9F8] p-6"
    : "flex min-h-64 items-center justify-center p-6";
}

function PageLoading({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div
      className={loadingClass(fullScreen)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-3 text-sm text-slate-500">
        <span
          aria-hidden="true"
          className="size-8 animate-spin rounded-full border-2 border-[#DCEAE4] border-t-[#1D6B55] motion-reduce:animate-none"
        />
        <span>Loading page...</span>
      </div>
    </div>
  );
}

// Handles lazy chunk errors as well as render errors within this route.
// A full reload also permits recovery from outdated deployment chunks.
class PageLoadErrorBoundary extends Component<
  BoundaryProps,
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (this.state.failed) {
      return (
        <div className={loadingClass(this.props.fullScreen)}>
          <div
            role="alert"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
          >
            <h2 className="text-lg font-bold text-[#123B32]">
              Unable to load this page
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Check your connection and reload the application.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function RouteLoadBoundary({
  children,
  fullScreen = false,
}: BoundaryProps) {
  return (
    <PageLoadErrorBoundary fullScreen={fullScreen}>
      <Suspense fallback={<PageLoading fullScreen={fullScreen} />}>
        {children}
      </Suspense>
    </PageLoadErrorBoundary>
  );
}

// Only this inner boundary resets between routes, not the dashboard shell.
export function PageLoadOutlet() {
  const { pathname } = useLocation();
  return (
    <RouteLoadBoundary key={pathname}>
      <Outlet />
    </RouteLoadBoundary>
  );
}
