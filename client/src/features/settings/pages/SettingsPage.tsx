import { useEffect, useState } from "react";

import {
  Settings,
  UserRound,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
  Info,
} from "lucide-react";

import SettingsTabs from "../components/SettingsTabs";
import ProfileSettings from "../components/ProfileSettings";
import CompanySettings from "../components/CompanySettings";
import SecuritySettings from "../components/SecuritySettings";
import NotificationSettings from "../components/NotificationSettings";
import GeneralSettings from "../components/GeneralSettings";

import { mockSettings } from "../data/mockSettings";

import type {
  AppSettings,
  SettingsTab,
} from "../types/settings.types";

const STORAGE_KEY = "propertycare-settings-v1";

function loadSettings(): AppSettings {
  try {
    const storedSettings = localStorage.getItem(STORAGE_KEY);

    if (storedSettings) {
      const parsed = JSON.parse(storedSettings) as Partial<AppSettings>;

      return {
        profile: {
          ...mockSettings.profile,
          ...parsed.profile,
        },
        company: {
          ...mockSettings.company,
          ...parsed.company,
        },
        notifications: {
          ...mockSettings.notifications,
          ...parsed.notifications,
        },
        general: {
          ...mockSettings.general,
          ...parsed.general,
        },
      };
    }
  } catch {
    return mockSettings;
  }

  return mockSettings;
}

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<AppSettings>(loadSettings);

  const [activeTab, setActiveTab] =
    useState<SettingsTab>("profile");

  const [notification, setNotification] = useState("");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notification]);

  function saveSettings<K extends keyof AppSettings>(
    section: K,
    data: AppSettings[K],
  ) {
    const updatedSettings: AppSettings = {
      ...settings,
      [section]: data,
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedSettings),
      );

      setSettings(updatedSettings);
      setStorageError("");

      setNotification("Settings saved successfully.");
    } catch {
      setNotification("");

      setStorageError(
        "Unable to save settings to browser storage. Please try again.",
      );
    }
  }

  const summaryCards = [
    {
      title: "Account Role",
      value: settings.profile.role,
      description: "Current account role",
      icon: UserRound,
      color: "bg-[#E9F4EF] text-[#1D6B55]",
    },
    {
      title: "Organization",
      value: settings.company.companyName,
      description: "Registered organization",
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Security",
      value: "Local Demo",
      description: "Authentication integration pending",
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your account and application preferences.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#123B32] shadow-sm">
          <Settings size={18} />
          Account Settings
        </div>
      </section>

      {/* Success Notification */}
      {notification && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700"
        >
          <CheckCircle2 size={21} className="shrink-0" />

          <p className="flex-1 text-sm font-medium">
            {notification}
          </p>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
            className="rounded-lg p-1 hover:bg-emerald-100"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Storage Error */}
      {storageError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={21} className="shrink-0" />

          <p className="flex-1 text-sm">
            {storageError}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setStorageError("")}
            className="rounded-lg p-1 hover:bg-red-100"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="mt-2 wrap-break-word text-lg font-bold text-[#123B32]">
                    {card.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {card.description}
                  </p>
                </div>

                <div
                  className={`shrink-0 rounded-xl p-3 ${card.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Settings Content */}
      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        {/* Settings Navigation */}
        <SettingsTabs
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Active Settings Panel */}
        <div className="min-w-0">
          {activeTab === "profile" && (
            <ProfileSettings
              data={settings.profile}
              onSave={(data) => saveSettings("profile", data)}
            />
          )}

          {activeTab === "company" && (
            <CompanySettings
              data={settings.company}
              onSave={(data) => saveSettings("company", data)}
            />
          )}

          {activeTab === "security" && (
            <SecuritySettings />
          )}

          {activeTab === "notifications" && (
            <NotificationSettings
              data={settings.notifications}
              onSave={(data) =>
                saveSettings("notifications", data)
              }
            />
          )}

          {activeTab === "general" && (
            <GeneralSettings
              data={settings.general}
              onSave={(data) => saveSettings("general", data)}
            />
          )}
        </div>
      </section>

      {/* Information Banner */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-[#1D6B55]"
        />

        <p className="text-xs leading-relaxed text-slate-500">
          Your settings are stored in this browser. Account
          synchronization, authentication and system-wide
          preferences will be available after backend integration.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © 2026 PropertyCare LK. All rights reserved.
        </p>
      </footer>
    </div>
  );
}