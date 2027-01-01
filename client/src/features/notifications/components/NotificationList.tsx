import { BellOff } from "lucide-react";

import NotificationCard from "./NotificationCard";

import type {
  AppNotification,
} from "../types/notification.types";

interface NotificationListProps {
  notifications: AppNotification[];
  onToggleRead: (id: string) => void;
  onDelete: (notification: AppNotification) => void;
  disabled?: boolean;
}

export default function NotificationList({
  notifications,
  onToggleRead,
  onDelete,
  disabled = false,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F4EF] text-[#1D6B55]">
          <BellOff size={30} />
        </div>

        <h3 className="mt-5 text-lg font-bold text-[#123B32]">
          No Notifications Found
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          There are no notifications matching your current
          filters. Try changing your search or filter options.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onToggleRead={onToggleRead}
          onDelete={onDelete}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
