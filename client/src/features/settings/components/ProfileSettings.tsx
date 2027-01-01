import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  UserRound,
  Camera,
  Save,
  RotateCcw,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import type {
  ProfileSettingsData,
  SettingsFormProps,
} from "../types/settings.types";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

export default function ProfileSettings({
  data,
  onSave,
}: SettingsFormProps<ProfileSettingsData>) {
  const [form, setForm] = useState(data);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  function updateField(
    field: keyof ProfileSettingsData,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.type,
      )
    ) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 512 * 1024) {
      setError("Profile image must be 512 KB or smaller.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("avatar", reader.result);
        setError("");
      }
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");

    onSave({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      bio: form.bio.trim(),
    });
  }

  function handleReset() {
    setForm(data);
    setError("");
  }

  const initials =
    form.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "PC";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <UserRound size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Profile Settings
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Manage your personal information and profile.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-6">
        <div className="flex flex-col gap-5 rounded-2xl bg-[#F3F8F5] p-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#DCEDE5] text-3xl font-bold text-[#123B32] shadow-sm">
            {form.avatar ? (
              <img
                src={form.avatar}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-[#123B32]">
              {form.fullName || "Your Profile"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {form.role}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#123B32] shadow-sm"
              >
                <Camera size={15} />
                Change Photo
              </button>

              {form.avatar && (
                <button
                  type="button"
                  onClick={() => updateField("avatar", "")}
                  className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              )}
            </div>

            <p className="mt-3 text-xs text-slate-400">
              JPG, PNG or WebP. Maximum size 512 KB.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>

            <input
              id="profile-name"
              required
              value={form.fullName}
              onChange={(event) =>
                updateField("fullName", event.target.value)
              }
              className={inputClass}
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Mail size={15} />
              Email Address
            </label>

            <input
              id="profile-email"
              type="email"
              required
              value={form.email}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-slate-50`}
              aria-describedby="profile-email-help"
            />
            <p id="profile-email-help" className="mt-2 text-xs text-slate-500">
              Your sign-in email cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Phone size={15} />
              Phone Number
            </label>

            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={(event) =>
                updateField("phone", event.target.value)
              }
              className={inputClass}
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label
              htmlFor="profile-role"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <ShieldCheck size={15} />
              Role
            </label>

            <input
              id="profile-role"
              value={form.role}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-slate-50`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Bio
          </label>

          <textarea
            id="profile-bio"
            rows={4}
            value={form.bio}
            maxLength={500}
            onChange={(event) =>
              updateField("bio", event.target.value)
            }
            className={inputClass}
            placeholder="Write a short description about yourself"
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {form.bio.length}/500
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55]"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </section>
  );
}
