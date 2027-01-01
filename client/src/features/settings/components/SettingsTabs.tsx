import {
  UserRound,
  Building2,
  ShieldCheck,
  Bell,
  Settings,
  ChevronRight,
} from "lucide-react";

import type { SettingsTab } from "../types/settings.types";

interface SettingsTabsProps {
  activeTab: SettingsTab;
  allowedTabs: SettingsTab[];
  disabled?: boolean;
  onChange: (tab: SettingsTab) => void;
}

const tabs = [
  {
    id: "profile",
    label: "Profile Settings",
    description: "Personal information",
    icon: UserRound,
  },
  {
    id: "company",
    label: "Company Settings",
    description: "Organization details",
    icon: Building2,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and security",
    icon: ShieldCheck,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Notification preferences",
    icon: Bell,
  },
  {
    id: "general",
    label: "General Settings",
    description: "Application preferences",
    icon: Settings,
  },
] as const;

export default function SettingsTabs({
  activeTab,
  allowedTabs,
  disabled = false,
  onChange,
}: SettingsTabsProps) {
  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 px-2">
        <h2 className="text-sm font-bold text-[#123B32]">
          Settings Menu
        </h2>

        <p className="mt-1 text-xs text-slate-400">
          Manage your preferences
        </p>
      </div>

      <nav
        aria-label="Settings navigation"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1"
      >
        {tabs.filter((tab) => allowedTabs.includes(tab.id)).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              disabled={disabled}
              onClick={() => onChange(tab.id)}
              className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                isActive
                  ? "bg-[#123B32] text-white"
                  : "text-slate-600 hover:bg-[#F3F8F5]"
              }`}
            >
              <div
                className={`rounded-lg p-2.5 ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "bg-[#E9F4EF] text-[#1D6B55]"
                }`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {tab.label}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    isActive
                      ? "text-white/60"
                      : "text-slate-400"
                  }`}
                >
                  {tab.description}
                </p>
              </div>

              <ChevronRight
                size={16}
                className="shrink-0"
              />
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
