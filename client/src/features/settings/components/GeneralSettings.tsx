import { useState } from "react";
import type { FormEvent } from "react";

import {
  Settings,
  Globe,
  Wallet,
  Clock,
  CalendarDays,
  Languages,
  List,
  Save,
  RotateCcw,
  Info,
} from "lucide-react";

import type {
  GeneralSettingsData,
  SettingsFormProps,
} from "../types/settings.types";

const selectClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

export default function GeneralSettings({
  data,
  onSave,
}: SettingsFormProps<GeneralSettingsData>) {
  const [form, setForm] = useState(data);

  function updateField<K extends keyof GeneralSettingsData>(
    field: K,
    value: GeneralSettingsData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(form);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <Settings size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            General Settings
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Customize your application preferences.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-7">
        <div className="flex items-center gap-4 rounded-xl bg-[#F3F8F5] p-4">
          <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
            <Globe size={24} />
          </div>

          <div>
            <p className="text-sm font-bold text-[#123B32]">
              Regional Preferences
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Configure your preferred region and formats.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="settings-currency"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Wallet size={16} />
              Currency
            </label>

            <select
              id="settings-currency"
              value={form.currency}
              onChange={(event) =>
                updateField("currency", event.target.value)
              }
              className={selectClass}
            >
              <option value="LKR">LKR - Sri Lankan Rupee</option>
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="GBP">GBP - British Pound</option>
              <option value="INR">INR - Indian Rupee</option>
            </select>

            <p className="mt-2 text-xs text-slate-400">
              Preferred currency for financial records.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-timezone"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Clock size={16} />
              Timezone
            </label>

            <select
              id="settings-timezone"
              value={form.timezone}
              onChange={(event) =>
                updateField("timezone", event.target.value)
              }
              className={selectClass}
            >
              <option value="Asia/Colombo">
                Asia/Colombo (UTC+05:30)
              </option>

              <option value="Asia/Kolkata">
                Asia/Kolkata
              </option>

              <option value="Asia/Dubai">
                Asia/Dubai
              </option>

              <option value="Europe/London">
                Europe/London
              </option>

              <option value="UTC">UTC</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-language"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Languages size={16} />
              Language
            </label>

            <select
              id="settings-language"
              value={form.language}
              onChange={(event) =>
                updateField("language", event.target.value)
              }
              className={selectClass}
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-date-format"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <CalendarDays size={16} />
              Date Format
            </label>

            <select
              id="settings-date-format"
              value={form.dateFormat}
              onChange={(event) =>
                updateField("dateFormat", event.target.value)
              }
              className={selectClass}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="mb-5 text-sm font-bold text-[#123B32]">
            Display Preferences
          </h3>

          <label
            htmlFor="settings-page-size"
            className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
          >
            <List size={17} />
            Items Per Page
          </label>

          <select
            id="settings-page-size"
            value={form.itemsPerPage}
            onChange={(event) =>
              updateField(
                "itemsPerPage",
                Number(event.target.value),
              )
            }
            className={selectClass}
          >
            <option value={5}>5 items</option>
            <option value={10}>10 items</option>
            <option value={20}>20 items</option>
            <option value={50}>50 items</option>
          </select>

          <p className="mt-2 text-xs text-slate-400">
            Preferred number of records displayed per page.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <Info size={18} className="shrink-0 text-blue-600" />

          <p className="text-xs leading-relaxed text-blue-700">
            Preferences are saved locally. Application-wide
            language, currency formatting and pagination will
            be connected during system integration.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setForm(data)}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
          >
            <Save size={17} />
            Save Preferences
          </button>
        </div>
      </form>
    </section>
  );
}