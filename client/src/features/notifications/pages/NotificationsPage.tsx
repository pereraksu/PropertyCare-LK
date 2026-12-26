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
} from "lucide-react";

import NotificationFilters from "../components/NotificationFilters";
import NotificationList from "../components/NotificationList";

import { mockNotifications } from "../data/mockNotifications";

import type {
  AppNotification,
  NotificationFilterValues,
} from "../types/notification.types";

const STORAGE_KEY = "propertycare-notifications";

const initialFilters: NotificationFilterValues = {
  search: "",
  category: "All",
  priority: "All",
  status: "All",
};

type DeleteTarget =
  | {
      type: "single";
      notification: AppNotification;
    }
  | {
      type: "all-read";
    };

function loadNotifications(): AppNotification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored);

      if (Array.isArray(parsed)) {
        return parsed as AppNotification[];
      }
    }
  } catch {
    return mockNotifications;
  }

  return mockNotifications;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(loadNotifications);

  const [filters, setFilters] =
    useState<NotificationFilterValues>(initialFilters);

  const [deleteTarget, setDeleteTarget] =
    useState<DeleteTarget | null>(null);

  const [feedback, setFeedback] = useState("");

  const [storageError, setStorageError] = useState("");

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
      if (event.key === "Escape") {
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
  }, [deleteTarget]);

  /* Save notifications */
  function saveNotifications(
    updatedNotifications: AppNotification[],
  ) {
    setNotifications(updatedNotifications);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedNotifications),
      );

      setStorageError("");
    } catch {
      setStorageError(
        "Changes could not be saved to browser storage.",
      );
    }
  }

  /* Summary calculations */
  const totalNotifications = notifications.length;

  const unreadNotifications = notifications.filter(
    (notification) =>
      notification.status === "Unread",
  ).length;

  const readNotifications = notifications.filter(
    (notification) =>
      notification.status === "Read",
  ).length;

  const highPriorityNotifications =
    notifications.filter(
      (notification) =>
        notification.priority === "High" ||
        notification.priority === "Urgent",
    ).length;

  const stats = [
    {
      title: "Total Notifications",
      value: totalNotifications,
      icon: Bell,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Unread Notifications",
      value: unreadNotifications,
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

  /* Search and filters */
  const filteredNotifications = notifications
    .filter((notification) => {
      const search = filters.search
        .trim()
        .toLowerCase();

      const matchesSearch =
        notification.id.toLowerCase().includes(search) ||
        notification.title.toLowerCase().includes(search) ||
        notification.message.toLowerCase().includes(search) ||
        notification.category.toLowerCase().includes(search);

      const matchesCategory =
        filters.category === "All" ||
        notification.category === filters.category;

      const matchesPriority =
        filters.priority === "All" ||
        notification.priority === filters.priority;

      const matchesStatus =
        filters.status === "All" ||
        notification.status === filters.status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus
      );
    })
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    );

  /* Mark as read / unread */
  function handleToggleRead(id: string) {
    const selected = notifications.find(
      (notification) => notification.id === id,
    );

    if (!selected) return;

    const updatedNotifications =
      notifications.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              status:
                notification.status === "Unread"
                  ? ("Read" as const)
                  : ("Unread" as const),
            }
          : notification,
      );

    saveNotifications(updatedNotifications);

    setFeedback(
      selected.status === "Unread"
        ? "Notification marked as read."
        : "Notification marked as unread.",
    );
  }

  /* Mark all notifications as read */
  function handleMarkAllRead() {
    if (unreadNotifications === 0) return;

    const updatedNotifications =
      notifications.map((notification) => ({
        ...notification,
        status: "Read" as const,
      }));

    saveNotifications(updatedNotifications);

    setFeedback(
      "All notifications marked as read.",
    );
  }

  /* Open delete confirmation */
  function handleDeleteRequest(
    notification: AppNotification,
  ) {
    setDeleteTarget({
      type: "single",
      notification,
    });
  }

  /* Confirm deletion */
  function handleConfirmDelete() {
    if (!deleteTarget) return;

    if (deleteTarget.type === "single") {
      const id = deleteTarget.notification.id;

      const updatedNotifications =
        notifications.filter(
          (notification) => notification.id !== id,
        );

      saveNotifications(updatedNotifications);

      setFeedback(
        "Notification deleted successfully.",
      );
    } else {
      const updatedNotifications =
        notifications.filter(
          (notification) =>
            notification.status !== "Read",
        );

      saveNotifications(updatedNotifications);

      setFeedback(
        "All read notifications cleared successfully.",
      );
    }

    setDeleteTarget(null);
  }

  /* Clear filters */
  function handleClearFilters() {
    setFilters(initialFilters);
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
            disabled={unreadNotifications === 0}
            onClick={handleMarkAllRead}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={18} />
            Mark All as Read
          </button>

          <button
            type="button"
            disabled={readNotifications === 0}
            onClick={() =>
              setDeleteTarget({
                type: "all-read",
              })
            }
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={17} />
            Clear Read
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

      {/* Storage Error */}
      {storageError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertTriangle
            size={19}
            className="shrink-0"
          />

          <span>{storageError}</span>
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
                    {stat.value}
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
              setFilters({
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
        onChange={setFilters}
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
              {filteredNotifications.length}{" "}
              {filteredNotifications.length === 1
                ? "notification"
                : "notifications"}{" "}
              found
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-[#1D6B55]" />
            Unread
          </div>

        </div>

        <NotificationList
          notifications={filteredNotifications}
          onToggleRead={handleToggleRead}
          onDelete={handleDeleteRequest}
        />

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
          onClick={() => setDeleteTarget(null)}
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
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <h2
              id="delete-dialog-title"
              className="mt-5 text-xl font-bold text-[#123B32]"
            >
              {deleteTarget.type === "single"
                ? "Delete Notification?"
                : "Clear Read Notifications?"}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {deleteTarget.type === "single"
                ? `Are you sure you want to delete "${deleteTarget.notification.title}"? This action cannot be undone.`
                : `Are you sure you want to delete all ${readNotifications} read notifications? Unread notifications will not be affected.`}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                autoFocus
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {deleteTarget.type === "single"
                  ? "Delete Notification"
                  : "Clear All Read"}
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