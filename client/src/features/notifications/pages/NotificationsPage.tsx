import { useEffect, useState } from "react";

import {
  Bell,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  CheckCheck,
  Trash2,
  X,
  Info,
  RefreshCw,
} from "lucide-react";

import NotificationFilters from "../components/NotificationFilters";
import NotificationList from "../components/NotificationList";

import { useNotifications } from "../hooks/useNotifications";
import { useAuth } from "../../auth/hooks/useAuth";

import {
  INITIAL_NOTIFICATION_FILTERS as initialFilters,
  type AppNotification,
  type NotificationFilterValues,
} from "../types/notification.types";

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p role="status" className="p-5 text-sm text-slate-500">Loading account...</p>;
  }

  if (!user?.isActive || !["admin", "manager", "staff"].includes(user.role)) {
    return <p role="alert" className="p-5 text-sm text-slate-500">Please sign in with an authorized account.</p>;
  }

  return <NotificationsContent key={user.id + ":" + user.role} />;
}

function NotificationsContent() {
  const [filters, setFilters] = useState<NotificationFilterValues>(initialFilters);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<AppNotification | null>(null);
  const [feedback, setFeedback] = useState("");

  const {
    notifications, pagination, summary, loading, fetching, saving,
    queryError, summaryError, mutationError, clearError,
    refreshNotifications, markAsRead, markAsUnread, markAllAsRead,
    deleteNotification,
  } = useNotifications(filters, page, PAGE_SIZE);

  const totalNotifications = summary?.totalNotifications;
  const unreadNotifications = summary?.unreadNotifications ?? 0;
  const readNotifications = summary?.readNotifications;
  const highPriorityNotifications = summary
    ? summary.highPriorityNotifications + summary.urgentNotifications
    : undefined;
  const totalMatches = pagination?.total;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  /* Auto-hide success notification */
  useEffect(() => {
    if (!feedback) return;

    const timer = window.setTimeout(() => {
      setFeedback("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [feedback]);

  /* Close confirmation modal with Escape */
  useEffect(() => {
    if (!deleteTarget) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        setDeleteTarget(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [deleteTarget, saving]);

  const stats = [
    {
      title: "Total Notifications",
      value: totalNotifications,
      icon: Bell,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Unread Notifications",
      value: summary?.unreadNotifications,
      icon: BellRing,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Read Notifications",
      value: readNotifications,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "High Priority",
      value: highPriorityNotifications,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  function handleFiltersChange(next: NotificationFilterValues) {
    setPage(1);
    setFilters(next);
  }

  async function handleToggleRead(id: string) {
    const selected = notifications.find((notification) => notification.id === id);
    if (!selected || saving) return;
    setFeedback("");
    const wasUnread = selected.status === "Unread";
    const ok = wasUnread ? await markAsRead(id) : await markAsUnread(id);
    if (!ok) return;
    setFeedback(wasUnread ? "Notification marked as read." : "Notification marked as unread.");
  }

  async function handleMarkAllRead() {
    if (!summary || unreadNotifications === 0 || saving) return;
    setFeedback("");
    if (await markAllAsRead()) {
      setPage(1);
      setFeedback("All notifications marked as read.");
    }
  }

  function handleDeleteRequest(notification: AppNotification) {
    if (saving) return;
    clearError();
    setDeleteTarget(notification);
  }

  function closeDeleteDialog() {
    if (saving) return;
    setDeleteTarget(null);
    clearError();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || saving) return;
    setFeedback("");
    if (await deleteNotification(deleteTarget.id)) {
      if (notifications.length === 1 && page > 1) {
        setPage(page - 1);
      }
      setDeleteTarget(null);
      setFeedback("Notification deleted successfully.");
    }
  }

  function handleClearFilters() {
    handleFiltersChange(initialFilters);
  }

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Stay updated with important activities and
            system alerts.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          <button
            type="button"
            disabled={saving || !summary || unreadNotifications === 0}
            onClick={handleMarkAllRead}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={18} />
            Mark All as Read
          </button>

          <button
            type="button"
            disabled={fetching || saving}
            onClick={() => void refreshNotifications()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>

        </div>
      </section>

      {/* Success Feedback */}
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2
              size={19}
              className="shrink-0"
            />

            {feedback}
          </div>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback("")}
            className="rounded-lg p-1 hover:bg-emerald-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* API Errors */}
      {(queryError || summaryError || (!deleteTarget && mutationError)) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertTriangle
            size={19}
            className="shrink-0"
          />

          <span>{queryError || summaryError || mutationError}</span>
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight text-[#123B32]">
                    {stat.value ?? "—"}
                  </p>
                </div>

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={23} />
                </div>

              </div>
            </div>
          );
        })}

      </section>

      {/* Unread Notification Banner */}
      {unreadNotifications > 0 && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#CDE5D9] bg-[#E9F4EF] p-5 sm:flex-row sm:items-center">

          <div className="flex items-start gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D6B55]">
              <BellRing size={22} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#123B32]">
                You have {unreadNotifications} unread{" "}
                {unreadNotifications === 1
                  ? "notification"
                  : "notifications"}
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#1D6B55]">
                Review your latest updates to stay informed
                about your property management activities.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={() =>
              handleFiltersChange({
                ...initialFilters,
                status: "Unread",
              })
            }
            className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#123B32] shadow-sm transition hover:bg-[#F3F8F5]"
          >
            View Unread
          </button>

        </section>
      )}

      {/* Notification Filters */}
      <NotificationFilters
        filters={filters}
        onChange={handleFiltersChange}
        onClear={handleClearFilters}
      />

      {/* Notification List */}
      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Notifications
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {loading ? "Loading notifications..." : queryError && totalMatches === undefined
                ? "Unable to load notifications"
                : totalMatches === undefined
                  ? "Notifications"
                  : `${totalMatches} ${totalMatches === 1 ? "notification" : "notifications"} found`}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-[#1D6B55]" />
            Unread
          </div>

        </div>

        {loading ? (
          <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : queryError && !pagination ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center text-sm text-slate-500">
            Notifications could not be loaded. Use Refresh to try again.
          </div>
        ) : (
          <NotificationList
            notifications={notifications}
            onToggleRead={handleToggleRead}
            onDelete={handleDeleteRequest}
            disabled={saving || Boolean(queryError)}
          />
        )}

        {(page > 1 || (pagination && totalPages > 1)) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
            <span>Page {page}{pagination ? ` of ${totalPages}` : ""}</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1 || fetching || saving}
                onClick={() => setPage(1)}
                className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40">
                First
              </button>
              <button type="button" disabled={page <= 1 || fetching || saving}
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40">
                Previous
              </button>
              <button type="button" disabled={!pagination || page >= totalPages || fetching || saving}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40">
                Next
              </button>
            </div>
          </div>
        )}

      </section>

      {/* Information */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-[#1D6B55]"
        />

        <p className="text-xs leading-relaxed text-slate-500">
          Notifications help you stay informed about
          property updates, maintenance requests,
          contractor activities, quotations, work orders
          and expense payments.
        </p>

      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={closeDeleteDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="flex items-start justify-between">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={26} />
              </div>

              <button
                type="button"
                aria-label="Close confirmation"
                disabled={saving}
                onClick={closeDeleteDialog}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <h2
              id="delete-dialog-title"
              className="mt-5 text-xl font-bold text-[#123B32]"
            >
              Delete Notification?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              { `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.` }
            </p>

            {mutationError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {mutationError}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                autoFocus
                disabled={saving}
                onClick={closeDeleteDialog}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={saving}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Deleting..." : "Delete Notification"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © 2026 PropertyCare LK. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
