import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { X, ShieldCheck, UserPlus, LoaderCircle } from "lucide-react";
import { getErrorMessage } from "../../auth/api/auth.api";
import { USER_ROLES } from "../types/user.types";
import type { ManagedUser, UserChange, UserRole } from "../types/user.types";

export type UserAction =
  | { kind: "create" }
  | { kind: "edit" | "role" | "status"; user: ManagedUser };

interface Props {
  action: UserAction;
  onClose: () => void;
  onSave: (change: UserChange) => Promise<ManagedUser>;
  onSuccess: (message: string) => void;
}

const field = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#196B58] focus:ring-2 focus:ring-[#E9F4EF] disabled:bg-slate-50 disabled:text-slate-500";
const roleName = (role: UserRole) => role === "admin" ? "Administrator" : role === "manager" ? "Manager" : "Staff";

export default function UserFormDialog({ action, onClose, onSave, onSuccess }: Props) {
  const target = action.kind === "create" ? undefined : action.user;
  const [name, setName] = useState(target?.name ?? "");
  const [email, setEmail] = useState(target?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(target?.role ?? "staff");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  const title = action.kind === "create" ? "Add User" : action.kind === "edit" ? "Edit User" :
    action.kind === "role" ? "Change User Role" : target?.isActive ? "Deactivate User" : "Activate User";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setError("");
    let change: UserChange;
    if (action.kind === "create" || action.kind === "edit") {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2 || cleanName.length > 100) {
        setError("Full name must contain 2–100 characters."); return;
      }
      if (action.kind === "create") {
        if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) ||
            !/[0-9]/.test(password) || new TextEncoder().encode(password).length > 72) {
          setError("Use 8 or more characters, uppercase and lowercase letters, and a number (maximum 72 UTF-8 bytes)."); return;
        }
        change = { kind: "create", name: cleanName, email: cleanEmail, password, role };
      } else {
        change = { kind: "edit", id: action.user.id, name: cleanName,
          ...(action.user.role !== "admin" && cleanEmail !== action.user.email ? { email: cleanEmail } : {}) };
      }
    } else if (action.kind === "role") {
      if (role === action.user.role) { setError("Select a different role."); return; }
      change = { kind: "role", id: action.user.id, role };
    } else {
      change = { kind: "status", id: action.user.id, isActive: !action.user.isActive };
    }

    busy.current = true;
    setSaving(true);
    try {
      const saved = await onSave(change);
      setPassword("");
      onSuccess(change.kind === "create" ? `${saved.name} was created.` :
        change.kind === "status" ? `${saved.name} was ${saved.isActive ? "activated" : "deactivated"}.` :
        change.kind === "role" ? `Role updated for ${saved.name}.` : `Details updated for ${saved.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="user-dialog-title"
      onCancel={(event) => { event.preventDefault(); if (!busy.current) onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#196B58]">{action.kind === "create" ? <UserPlus size={22} /> : <ShieldCheck size={22} />}</div>
        <div className="flex-1 min-w-0">
          <h2 id="user-dialog-title" className="text-xl font-bold text-[#123B32]">{title}</h2>
          <p className="text-sm text-slate-500">{target?.email ?? "Create a new workspace account"}</p>
        </div>
        <button type="button" aria-label="Close" disabled={saving} onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40"><X size={20} /></button>
      </div>
      <form onSubmit={(event) => void submit(event)}>
        <div className="space-y-5 p-5 sm:p-6">
          {(action.kind === "create" || action.kind === "edit") && <>
            <label className="block text-sm font-medium">Full Name *
              <input className={`mt-2 ${field}`} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} disabled={saving} autoComplete="off" />
            </label>
            <label className="block text-sm font-medium">Email Address *
              <input className={`mt-2 ${field}`} type="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} required disabled={saving || target?.role === "admin"} autoComplete="off" />
              {target?.role === "admin" && <span className="mt-1 block text-xs text-slate-500">Administrator sign-in email is protected.</span>}
            </label>
          </>}
          {action.kind === "create" && <label className="block text-sm font-medium">Initial Password *
            <input className={`mt-2 ${field}`} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} disabled={saving} />
            <span className="mt-1 block text-xs text-slate-500">At least 8 characters, uppercase, lowercase and a number. Share securely.</span>
          </label>}
          {(action.kind === "role" || action.kind === "create") && <>
            <label className="block text-sm font-medium">{action.kind === "role" ? "New Role" : "Account Role"} *
              <select className={`mt-2 ${field}`} value={role} onChange={(e) => setRole(e.target.value as UserRole)} disabled={saving}>
                {USER_ROLES.filter((r) => r !== "admin" || !target || target.isActive).map((r) => <option key={r} value={r}>{roleName(r)}</option>)}
              </select>
            </label>
            {action.kind === "role" && <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">Changing the role invalidates the user's previous sessions. They will need to sign in again.</p>}
            {role === "admin" && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Administrators receive full access. Administrator accounts cannot be demoted or deactivated through this module.</p>}
          </>}
          {action.kind === "edit" && email.trim().toLowerCase() !== target?.email && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Changing the sign-in email invalidates existing sessions.</p>}
          {action.kind === "status" && <p className="text-sm leading-relaxed text-slate-600">
            {target?.isActive ? <>Deactivate <strong>{target.name}</strong>? Existing sessions will be invalidated and sign-in blocked until the account is activated again.</> :
              <>Activate <strong>{target?.name}</strong>? This account will be able to sign in again.</>}
          </p>}
          {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-5 sm:p-6">
          <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={saving || (action.kind === "role" && role === target?.role)}
            className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 ${action.kind === "status" && target?.isActive ? "bg-red-700 hover:bg-red-800" : "bg-[#123B32] hover:bg-[#196B58]"}`}>
            {saving && <LoaderCircle size={16} className="animate-spin" />}
            {saving ? "Saving..." : action.kind === "create" ? "Add User" : action.kind === "status" ? title : "Save Changes"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
