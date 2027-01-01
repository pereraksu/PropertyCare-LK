import { useState } from "react";

import {
  Bell,
  Mail,
  Wrench,
  FileText,
  ClipboardList,
  Wallet,
  Building2,
  ChartBar,
  Save,
  RotateCcw,
} from "lucide-react";

import type {
  NotificationSettingsData,
  SettingsFormProps,
} from "../types/settings.types";

import type { SettingsCapabilities } from "../types/settings.api.types";

const groups = [
  {
    title: "Notification Channels",
    items: [
      {
        key: "emailNotifications",
        title: "Email Notifications",
        description: "Receive updates through your email address.",
        icon: Mail,
        color: "bg-blue-50 text-blue-600",
      },
      {
        key: "systemNotifications",
        title: "System Notifications",
        description: "Receive notifications inside the application.",
        icon: Bell,
        color: "bg-[#E9F4EF] text-[#1D6B55]",
      },
    ],
  },
  {
    title: "Activity Notifications",
    items: [
      {
        key: "maintenanceAlerts",
        title: "Maintenance Alerts",
        description: "New requests and maintenance status updates.",
        icon: Wrench,
        color: "bg-amber-50 text-amber-600",
      },
      {
        key: "quotationAlerts",
        title: "Quotation Alerts",
        description: "New quotations and approval updates.",
        icon: FileText,
        color: "bg-purple-50 text-purple-600",
      },
      {
        key: "workOrderAlerts",
        title: "Work Order Alerts",
        description: "Work order assignments and progress updates.",
        icon: ClipboardList,
        color: "bg-cyan-50 text-cyan-600",
      },
      {
        key: "paymentAlerts",
        title: "Payment Alerts",
        description: "Payment confirmations and overdue reminders.",
        icon: Wallet,
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        key: "propertyUpdates",
        title: "Property Updates",
        description: "Property registrations and occupancy changes.",
        icon: Building2,
        color: "bg-blue-50 text-blue-600",
      },
      {
        key: "weeklyReports",
        title: "Weekly Reports",
        description: "Receive weekly property performance summaries.",
        icon: ChartBar,
        color: "bg-purple-50 text-purple-600",
      },
    ],
  },
] as const;

export default function NotificationSettings({
  data,
  onSave,
  capabilities,
  isManagement,
}: SettingsFormProps<NotificationSettingsData> & {
  capabilities: SettingsCapabilities;
  isManagement: boolean;
}) {
  const [form, setForm] = useState(data);

  function toggleSetting(
    key: keyof NotificationSettingsData,
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  }

  function available(key: keyof NotificationSettingsData): boolean {
    if (key === "emailNotifications") return capabilities.emailDeliveryAvailable;
    if (key === "weeklyReports") return capabilities.weeklyReportsAvailable;
    return true;
  }

  const availableKeys = (Object.keys(form) as (keyof NotificationSettingsData)[])
    .filter(available);
  const enabledCount = availableKeys.filter((key) => form[key]).length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <Bell size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Notification Preferences
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Choose which notifications you want to receive.
          </p>
        </div>
      </div>

      <div className="mt-7 flex items-center justify-between gap-3 rounded-xl bg-[#F3F8F5] p-4">
        <div>
          <p className="text-sm font-semibold text-[#123B32]">
            Enabled Preferences
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Manage your notification experience
          </p>
        </div>

        <span className="text-xl font-bold text-[#1D6B55]">
          {enabledCount}/{availableKeys.length}
        </span>
      </div>

      <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
        {isManagement
          ? "The system notification switch controls automatic in-app delivery. Category preferences apply when it is on."
          : "Preferences are stored for your account. Automatic management notifications are currently delivered only to administrators and managers."}
      </p>

      <div className="mt-7 space-y-7">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="mb-4 text-sm font-bold text-[#123B32]">
              {group.title}
            </h3>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {group.items.map((item) => {
                const Icon = item.icon;
                const supported = available(item.key);
                const enabled = supported && form[item.key];

                return (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 p-4"
                  >
                    <div
                      className={`shrink-0 rounded-xl p-2.5 ${item.color}`}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-700">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {supported ? item.description : "Not available yet."}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={!supported}
                      aria-label={item.title}
                      onClick={() => toggleSetting(item.key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        enabled
                          ? "bg-[#1D6B55]"
                          : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                          enabled
                            ? "translate-x-5"
                            : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => setForm(data)}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>

        <button
          type="button"
          onClick={() => onSave({
            ...form,
            emailNotifications: capabilities.emailDeliveryAvailable && form.emailNotifications,
            weeklyReports: capabilities.weeklyReportsAvailable && form.weeklyReports,
          })}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
        >
          <Save size={17} />
          Save Preferences
        </button>
      </div>
    </section>
  );
}
