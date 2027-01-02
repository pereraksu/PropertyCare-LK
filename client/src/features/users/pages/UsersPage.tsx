import { useState } from "react";
import {
  Users, UserCheck, UserMinus, ShieldCheck, UserPlus, RefreshCw, Search,
  Pencil, Shield, Power, AlertCircle, LoaderCircle, ChevronLeft, ChevronRight,
  CheckCircle2, X,
} from "lucide-react";
import { isAxiosError } from "axios";
import { getErrorMessage } from "../../auth/api/auth.api";
import { useAuth } from "../../auth/hooks/useAuth";
import { useUsers } from "../hooks/useUsers";
import UserFormDialog from "../components/UserFormDialog";
import type { UserAction } from "../components/UserFormDialog";
import type { ManagedUser, UserRole, UserStatus } from "../types/user.types";

const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#196B58] disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
const control = "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-[#196B58] focus:ring-2 focus:ring-[#E9F4EF]";
const panel = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const labels: Record<UserRole, string> = { admin: "Administrator", manager: "Manager", staff: "Staff" };
const roleColors: Record<UserRole, string> = { admin: "bg-purple-50 text-purple-700", manager: "bg-blue-50 text-blue-700", staff: "bg-slate-100 text-slate-700" };

function dateLabel(value: string | null): string {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-LK", {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "U";
}

function permissionError(error: unknown) {
  return isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0);
}

export default function UsersPage() {
  const { refreshUser } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [action, setAction] = useState<UserAction | null>(null);
  const [notice, setNotice] = useState("");

  const { list, summary, save, user } = useUsers({
    page, limit, ...(search ? { search } : {}), ...(role ? { role } : {}), ...(status ? { status } : {}),
  });

  const accessError = permissionError(list.error) || permissionError(summary.error);
  const record = summary.isError ? undefined : summary.data;
  const rows = list.isError ? [] : list.data?.users ?? [];
  const pagination = list.isError ? undefined : list.data?.pagination;
  const busy = list.isFetching || summary.isFetching;
  const cards = [
    { title: "Total Users", value: record?.totalUsers, Icon: Users, color: "bg-[#E9F4EF] text-[#196B58]", hint: "Registered accounts" },
    { title: "Active Users", value: record?.activeUsers, Icon: UserCheck, color: "bg-emerald-50 text-emerald-600", hint: "Accounts enabled" },
    { title: "Inactive Users", value: record?.inactiveUsers, Icon: UserMinus, color: "bg-amber-50 text-amber-600", hint: "Sign-in disabled" },
    { title: "Administrators", value: record?.adminUsers, Icon: ShieldCheck, color: "bg-blue-50 text-blue-600", hint: "Full workspace access" },
  ];

  function openAction(next: UserAction) {
    setNotice("");
    setAction(next);
  }

  function resetFilters() {
    setSearchInput(""); setSearch(""); setRole(""); setStatus(""); setPage(1);
  }

  function isProtected(target: ManagedUser) {
    return target.role === "admin" || target.id === user?.id;
  }

  async function refresh() {
    await Promise.all([list.refetch(), summary.refetch()]);
  }

  if (accessError) {
    return (
      <section className={`${panel} mx-auto mt-10 max-w-lg p-8 text-center`}>
        <AlertCircle size={36} className="mx-auto text-amber-600" />
        <h1 className="mt-4 text-xl font-bold text-[#123B32]">Access unavailable</h1>
        <p className="mt-2 text-sm text-slate-500">Your session or administrator permission could not be verified. Please verify your session.</p>
        <button type="button" onClick={() => void refreshUser().then(refresh)} className={`mt-5 ${secondary}`}><RefreshCw size={16} /> Verify Session</button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#196B58]">Administration</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#123B32] sm:text-3xl">User Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage workspace accounts, roles and access.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void refresh()} disabled={busy} className={secondary}><RefreshCw size={17} className={busy ? "animate-spin" : ""} /> Refresh</button>
          <button type="button" onClick={() => openAction({ kind: "create" })} className={primary}><UserPlus size={18} /> Add User</button>
        </div>
      </header>

      {notice && <div role="status" className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
        <CheckCircle2 size={20} className="shrink-0" /><span className="flex-1">{notice}</span>
        <button type="button" aria-label="Dismiss message" onClick={() => setNotice("")} className="rounded p-1"><X size={17} /></button>
      </div>}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-5" aria-label="User statistics">
        {cards.map(({ title, value, Icon, color, hint }) => (
          <div key={title} className={`${panel} p-4 sm:p-5`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">{title}</p>
              <div className={`shrink-0 rounded-xl p-2.5 ${color}`}><Icon size={20} /></div>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#123B32] tabular-nums">{value ?? "—"}</p>
            <p className="mt-2 text-xs text-slate-400">{hint}</p>
          </div>
        ))}
      </section>
      {summary.isError && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{getErrorMessage(summary.error)}</p>}

      <section className={`${panel} p-4 sm:p-5`}>
        <h2 className="mb-4 font-bold text-[#123B32]">User Filters</h2>
        <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(240px,2fr)_1fr_1fr_auto]" onSubmit={(event) => {
          event.preventDefault(); setSearch(searchInput.trim()); setPage(1);
        }}>
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
              <input aria-label="Search users" placeholder="Search name or email..." maxLength={100} value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)} className={`${control} pl-9`} />
            </div>
            <button type="submit" className={secondary}>Search</button>
          </div>
          <select aria-label="Filter by role" value={role} className={control} onChange={(e) => { setRole(e.target.value as UserRole | ""); setPage(1); }}>
            <option value="">All Roles</option><option value="admin">Administrator</option><option value="manager">Manager</option><option value="staff">Staff</option>
          </select>
          <select aria-label="Filter by status" value={status} className={control} onChange={(e) => { setStatus(e.target.value as UserStatus | ""); setPage(1); }}>
            <option value="">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
          <button type="button" className={secondary} onClick={resetFilters}>Reset</button>
        </form>
      </section>

      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-[#123B32]">All Users</h2>
            <p className="mt-1 text-sm text-slate-500">{pagination ? `${pagination.total} matching account${pagination.total === 1 ? "" : "s"}` : "Workspace accounts"}</p>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Per page
            <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className="rounded-lg border border-slate-200 p-2 text-sm text-slate-700">
              {[5, 10, 20, 50].map((size) => <option value={size} key={size}>{size}</option>)}
            </select>
          </label>
        </div>

        {list.isPending ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500"><LoaderCircle className="animate-spin text-[#196B58]" size={22} /> Loading users...</div> :
          list.isError ? <div role="alert" className="space-y-3 p-8 text-center text-sm text-red-700">
            <AlertCircle className="mx-auto" size={26} /><p>{getErrorMessage(list.error)}</p>
            <button type="button" className={secondary} onClick={() => void list.refetch()}>Try Again</button>
          </div> : rows.length === 0 ? <div className="p-12 text-center text-sm text-slate-500">
            <Users className="mx-auto mb-3 text-slate-300" size={36} /><p className="font-semibold text-slate-700">No users found</p><p className="mt-1">Try another search or reset the filters.</p>
          </div> :
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>{["User", "Role", "Status", "Last Login", "Actions"].map((head) => <th scope="col" key={head} className="px-5 py-3 font-semibold">{head}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((target) => {
                    const locked = isProtected(target);
                    return (
                      <tr key={target.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E9F4EF] font-semibold text-[#123B32]">{initials(target.name)}</span>
                            <div>
                              <p className="font-semibold text-slate-800">{target.name} {target.id === user?.id && <span className="text-xs font-normal text-[#196B58]">(You)</span>}</p>
                              <p className="mt-0.5 break-all text-xs text-slate-500">{target.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${roleColors[target.role]}`}>{labels[target.role]}</span></td>
                        <td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${target.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${target.isActive ? "bg-emerald-500" : "bg-slate-400"}`} />{target.isActive ? "Active" : "Inactive"}
                        </span></td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{dateLabel(target.lastLogin)}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button type="button" aria-label={`Edit ${target.name}`} title="Edit user" onClick={() => openAction({ kind: "edit", user: target })} className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"><Pencil size={16} /></button>
                            <button type="button" aria-label={`Change role for ${target.name}`} title={locked ? "Administrator role protected" : "Change role"} disabled={locked} onClick={() => openAction({ kind: "role", user: target })} className="rounded-lg bg-purple-50 p-2 text-purple-700 hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-40"><Shield size={16} /></button>
                            <button type="button" aria-label={`${target.isActive ? "Deactivate" : "Activate"} ${target.name}`} title={locked ? "Administrator status protected" : target.isActive ? "Deactivate" : "Activate"} disabled={locked} onClick={() => openAction({ kind: "status", user: target })} className={`rounded-lg p-2 disabled:cursor-not-allowed disabled:opacity-40 ${target.isActive ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}><Power size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          <span>{pagination ? `Page ${page} of ${Math.max(1, pagination.totalPages)}` : "Page " + page}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1 || list.isFetching} onClick={() => setPage(1)} className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40">First</button>
            <button type="button" disabled={page <= 1 || list.isFetching} onClick={() => setPage((p) => Math.max(1, p - 1))} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"><ChevronLeft size={15} /> Previous</button>
            <button type="button" disabled={!pagination || page >= pagination.totalPages || list.isFetching} onClick={() => setPage((p) => p + 1)} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40">Next <ChevronRight size={15} /></button>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
        <ShieldCheck size={19} className="shrink-0 text-[#196B58]" />
        <p>Administrator accounts are protected from role and status changes. Deactivate accounts to prevent sign-in without deleting their records.</p>
      </div>

      {action && <UserFormDialog action={action} onClose={() => setAction(null)} onSave={save}
        onSuccess={(message) => { setAction(null); setNotice(message); }} />}
    </div>
  );
}
