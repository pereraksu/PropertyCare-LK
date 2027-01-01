import { useEffect, useState } from "react";

import {
  UserRound,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
  Info,
  RefreshCw,
} from "lucide-react";

import SettingsTabs from "../components/SettingsTabs";
import ProfileSettings from "../components/ProfileSettings";
import CompanySettings from "../components/CompanySettings";
import SecuritySettings from "../components/SecuritySettings";
import NotificationSettings from "../components/NotificationSettings";
import GeneralSettings from "../components/GeneralSettings";

import { useSettings } from "../hooks/useSettings";
import { getSettingsErrorMessage } from "../api/settings.api";
import type { SettingsTab } from "../types/settings.types";

export default function SettingsPage() {
  const {
    settings, loading, refreshing, saving, enabled, error,
    refresh, saveProfile, saveCompany, saveNotifications, saveGeneral, changePassword,
  } = useSettings();
  const [selectedTab, setSelectedTab] = useState<SettingsTab>("profile");
  const [notification, setNotification] = useState("");
  const [saveError, setSaveError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notification]);

  async function saveSettings(save: () => Promise<unknown>) {
    setSaveError("");
    setNotification("");
    try {
      await save();
      setRevision((previous) => previous + 1);
      setNotification("Settings saved successfully.");
    } catch (error) {
      setSaveError(getSettingsErrorMessage(error));
    }
  }

  if (!settings) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-[#123B32]">Settings</h1>
        {enabled && loading ? (
          <p role="status" className="mt-4 text-sm text-slate-500">Loading account settings…</p>
        ) : (
          <div role="alert" className="mt-4 space-y-3 text-sm text-slate-600">
            <p>{error || "Your account settings are not available. Please sign in again."}</p>
            {enabled && <button type="button" onClick={() => void refresh()} disabled={refreshing}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold">Retry</button>}
          </div>
        )}
      </section>
    );
  }

  const permissions = settings.permissions;
  const allowedTabs: SettingsTab[] = [];
  if (permissions.canEditProfile) allowedTabs.push("profile");
  if (permissions.canEditCompanySettings && settings.company) allowedTabs.push("company");
  if (permissions.canChangePassword) allowedTabs.push("security");
  if (permissions.canEditNotificationPreferences) allowedTabs.push("notifications");
  if (permissions.canEditGeneralPreferences) allowedTabs.push("general");

  const activeTab = allowedTabs.includes(selectedTab) ? selectedTab : allowedTabs[0];
  const roleLabel = { admin: "Administrator", manager: "Manager", staff: "Staff" }[settings.account.role];
  const summaryCards = [
    {
      title: "Account Role",
      value: roleLabel,
      description: "Current account role",
      icon: UserRound,
      color: "bg-[#E9F4EF] text-[#1D6B55]",
    },
    {
      title: "Organization",
      value: settings.organizationName,
      description: "Registered organization",
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Security",
      value: settings.account.isActive ? "Active" : "Inactive",
      description: "Account status",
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

        <button type="button" onClick={() => void refresh().then((result) => { if (result.isSuccess) setRevision((previous) => previous + 1); })} disabled={saving || refreshing}
          className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#123B32] shadow-sm disabled:opacity-50">
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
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

      {/* Save Error */}
      {saveError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={21} className="shrink-0" />

          <p className="flex-1 text-sm">
            {saveError}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setSaveError("")}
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
        {activeTab && <SettingsTabs
          activeTab={activeTab}
          allowedTabs={allowedTabs}
          onChange={setSelectedTab}
          disabled={saving}
        />}

        <fieldset disabled={saving} className="min-w-0 disabled:opacity-75">
          {saving && <p role="status" className="mb-3 text-sm font-medium text-[#1D6B55]">Saving changes…</p>}
          {activeTab === "profile" && (
            <ProfileSettings
              key={`${settings.account.id}-profile-${revision}`}
              data={{ ...settings.profile, role: roleLabel }}
              onSave={(data) => void saveSettings(() => saveProfile({
                fullName: data.fullName,
                phone: data.phone,
                avatar: data.avatar,
                bio: data.bio,
              }))}
            />
          )}
          {activeTab === "company" && settings.company && (
            <CompanySettings
              key={`${settings.account.id}-company-${revision}`}
              data={settings.company}
              onSave={(data) => void saveSettings(() => saveCompany(data))}
            />
          )}
          {activeTab === "security" && (
            <SecuritySettings
              key={settings.account.id}
              onChangePassword={changePassword}
            />
          )}
          {activeTab === "notifications" && (
            <NotificationSettings
              key={`${settings.account.id}-notifications-${revision}`}
              data={settings.notifications}
              capabilities={settings.capabilities}
              isManagement={settings.account.role !== "staff"}
              onSave={(data) => void saveSettings(() => saveNotifications(data))}
            />
          )}
          {activeTab === "general" && (
            <GeneralSettings
              key={`${settings.account.id}-general-${revision}`}
              data={settings.general}
              onSave={(data) => void saveSettings(() => saveGeneral(data))}
            />
          )}
        </fieldset>
      </section>

      {/* Information Banner */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-[#1D6B55]"
        />

        <p className="text-xs leading-relaxed text-slate-500">
          Settings are saved to your account. Company settings are
          available only to authorized administrators.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} PropertyCare LK. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
