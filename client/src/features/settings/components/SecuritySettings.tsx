import { useState } from "react";
import type { FormEvent } from "react";

import {
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  Info,
  KeyRound,
} from "lucide-react";

import { getSettingsErrorMessage } from "../api/settings.api";
import type { ChangePasswordInput } from "../types/settings.api.types";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-12 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          required
          autoComplete={autoComplete}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
          placeholder={`Enter ${label.toLowerCase()}`}
        />

        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-[#123B32]"
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}

export default function SecuritySettings({ onChangePassword }: {
  onChangePassword: (input: ChangePasswordInput) => Promise<unknown>;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requirements = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    {
      label: "At least one lowercase letter",
      valid: /[a-z]/.test(newPassword),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(newPassword),
    },
    {
      label: "At most 72 UTF-8 bytes",
      valid: newPassword.length > 0 && new TextEncoder().encode(newPassword).length <= 72,
    },
  ];

  const strength = requirements.filter(
    (requirement) => requirement.valid,
  ).length;

  const strengthLabel = `${strength}/${requirements.length} met`;
  const strengthColor =
    strength === requirements.length ? "bg-emerald-500" : "bg-amber-500";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (strength !== requirements.length) {
      setError("New password must meet all requirements.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (new TextEncoder().encode(currentPassword).length > 72) {
      setError("Current password is too long.");
      return;
    }

    try {
      await onChangePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password changed. Please sign in again.");
    } catch (error) {
      setError(getSettingsErrorMessage(error));
      setCurrentPassword("");
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Security Settings
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Manage your password and account security.
          </p>
        </div>
      </div>

      <div className="mt-7 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-sm font-semibold text-blue-700">
            Account Security
          </p>

          <p className="mt-1 text-xs leading-relaxed text-blue-600">
            Changing your password signs you out of the current session.
            Sign in again using your new password.
          </p>
        </div>
      </div>

      <div className="mt-7 flex items-center gap-2">
        <LockKeyhole size={19} className="text-[#1D6B55]" />

        <h3 className="font-bold text-[#123B32]">
          Change Password
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <PasswordField
          id="current-password"
          label="Current Password"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
        />

        <PasswordField
          id="new-password"
          label="New Password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
        />

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Requirements met
            </p>

            <p className="text-xs font-semibold text-slate-600">
              {strengthLabel}
            </p>
          </div>

          <div className="flex gap-1.5">
            {requirements.map((requirement, index) => (
              <div
                key={requirement.label}
                className={`h-2 flex-1 rounded-full ${
                  index < strength
                    ? strengthColor
                    : "bg-slate-100"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">
            Password Requirements
          </p>

          {requirements.map((requirement) => (
            <div
              key={requirement.label}
              className={`flex items-center gap-2 text-xs ${
                requirement.valid
                  ? "text-emerald-600"
                  : "text-slate-500"
              }`}
            >
              {requirement.valid ? (
                <CheckCircle2 size={15} />
              ) : (
                <Circle size={15} />
              )}

              {requirement.label}
            </div>
          ))}
        </div>

        <PasswordField
          id="confirm-password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700"
          >
            {message}
          </p>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55] sm:w-auto"
          >
            <KeyRound size={17} />
            Change Password
          </button>
        </div>
      </form>
    </section>
  );
}
