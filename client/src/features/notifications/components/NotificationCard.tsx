import {
  Bell,
  Building2,
  Wrench,
  Users,
  FileText,
  ClipboardList,
  Wallet,
  CheckCheck,
  Mail,
  Trash2,
  Clock,
} from "lucide-react";

import type {
  AppNotification,
  NotificationCategory,
  NotificationPriority,
} from "../types/notification.types";

interface NotificationCardProps {
  notification: AppNotification;
  onToggleRead: (id: string) => void;
  onDelete: (notification: AppNotification) => void;
  disabled?: boolean;
}

const categoryStyles = {
  Property: {
    icon: Building2,
    color: "bg-blue-50 text-blue-600",
  },
  Maintenance: {
    icon: Wrench,
    color: "bg-amber-50 text-amber-600",
  },
  Contractor: {
    icon: Users,
    color: "bg-purple-50 text-purple-600",
  },
  Quotation: {
    icon: FileText,
    color: "bg-indigo-50 text-indigo-600",
  },
  "Work Order": {
    icon: ClipboardList,
    color: "bg-cyan-50 text-cyan-600",
  },
  Expense: {
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-600",
  },
  System: {
    icon: Bell,
    color: "bg-slate-100 text-slate-600",
  },
} satisfies Record<
  NotificationCategory,
  {
    icon: typeof Bell;
    color: string;
  }
>;

const priorityStyles: Record<
  NotificationPriority,
  string
> = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-600",
  High: "bg-amber-50 text-amber-700",
  Urgent: "bg-red-50 text-red-600",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  }).format(new Date(value));
}

export default function NotificationCard({
  notification,
  onToggleRead,
  onDelete,
  disabled = false,
}: NotificationCardProps) {
  const isUnread = notification.status === "Unread";

  const category = categoryStyles[notification.category];
  const Icon = category.icon;

  return (
    <article
      className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
        isUnread
          ? "border-[#BBDDD0] bg-[#F5FAF7]"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${category.color}`}
        >
          <Icon size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">
              {notification.id}
            </span>

            {isUnread && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1D6B55]">
                <span className="h-2 w-2 rounded-full bg-[#1D6B55]" />
                Unread
              </span>
            )}
          </div>

          <h3 className="mt-2 text-sm font-bold text-[#123B32] sm:text-base">
            {notification.title}
          </h3>

          <p className="mt-2 wrap-break-word text-sm leading-relaxed text-slate-500">
            {notification.message}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
              {notification.category}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[notification.priority]}`}
            >
              {notification.priority} Priority
            </span>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <Clock size={14} />
            <time dateTime={notification.createdAt}>
              {formatDate(notification.createdAt)}
            </time>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/70 pt-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onToggleRead(notification.id)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#1D6B55] transition hover:bg-[#E9F4EF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUnread ? (
            <CheckCheck size={16} />
          ) : (
            <Mail size={16} />
          )}

          {isUnread ? "Mark as Read" : "Mark as Unread"}
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-label={`Delete ${notification.title}`}
          title="Delete notification"
          onClick={() => onDelete(notification)}
          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}
