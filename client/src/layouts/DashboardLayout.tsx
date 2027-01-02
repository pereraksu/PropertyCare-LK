import { useState } from "react";

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Building2,
  LayoutDashboard,
  Building,
  Wrench,
  Users,
  FileText,
  ClipboardList,
  Wallet,
  Bell,
  Settings,
  Menu,
  Search,
  ChevronDown,
  X,
  Layers,
  ChartNoAxesCombined,
  LogOut,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../features/auth/hooks/useAuth";

import { useNotificationSummary } from "../features/notifications/hooks/useNotifications";

import { getErrorMessage } from "../features/auth/api/auth.api";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "PROPERTY MANAGEMENT",
    items: [
      {
        name: "Properties",
        path: "/properties",
        icon: Building,
      },
      {
        name: "Maintenance",
        path: "/maintenance",
        icon: Wrench,
      },
      {
        name: "Contractors",
        path: "/contractors",
        icon: Users,
      },
      {
        name: "Units",
        path: "/units",
        icon: Layers,
      },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      {
        name: "Quotations",
        path: "/quotations",
        icon: FileText,
      },
      {
        name: "Work Orders",
        path: "/work-orders",
        icon: ClipboardList,
      },
      {
        name: "Expenses",
        path: "/expenses",
        icon: Wallet,
      },
      {
        name: "Notifications",
        path: "/notifications",
        icon: Bell,
      },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      {
        name: "Reports & Analytics",
        path: "/reports",
        icon: ChartNoAxesCombined,
      },
    ],
  },
];

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/dashboard": "Dashboard",
  "/properties": "Properties",
  "/units": "Units",
  "/maintenance": "Maintenance",
  "/contractors": "Contractors",
  "/quotations": "Quotations",
  "/work-orders": "Work Orders",
  "/expenses": "Expenses",
  "/reports": "Reports & Analytics",
  "/notifications": "Notifications",
  "/settings": "Settings",
  "/users": "User Management",
};

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  manager: "Manager",
  staff: "Staff",
};

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [profileOpen, setProfileOpen] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const { unreadCount, error: notificationError } =
    useNotificationSummary();

  const notificationLabel = notificationError
    ? "Notifications (unread count unavailable)"
    : unreadCount === undefined
      ? "Notifications"
      : `Notifications (${unreadCount} unread)`;

  const currentPage =
    pageTitles[location.pathname] || "Workspace";

  const userName = user?.name || "User";

  const userEmail = user?.email || "";

  const userRole = user?.role || "";

  const visibleNavigation = userRole === "admin" && user?.isActive
    ? [
        ...navigation,
        {
          title: "ADMINISTRATION",
          items: [
            {
              name: "User Management",
              path: "/users",
              icon: ShieldCheck,
            },
          ],
        },
      ]
    : navigation;

  const roleLabel =
    roleLabels[userRole] || userRole || "User";

  const initials =
    userName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();

      setProfileOpen(false);
      setMobileMenuOpen(false);

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-slate-800">

      {/* Desktop Sidebar */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">

        {/* Logo */}

        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-100 px-6">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B32] text-white shadow-sm">
            <Building2 size={24} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#123B32]">
              PropertyCare LK
            </h1>

            <p className="text-[9px] font-bold uppercase tracking-[1.8px] text-slate-400">
              Management Platform
            </p>
          </div>

        </div>

        {/* Navigation */}

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">

          {visibleNavigation.map((group) => (
            <div key={group.title}>

              <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1">

                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      end={item.path === "/"}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-[#E9F4EF] text-[#123B32] shadow-sm"
                            : "text-slate-500 hover:bg-slate-50 hover:text-[#123B32]"
                        }`
                      }
                    >
                      <Icon size={19} strokeWidth={1.8} />

                      {item.name}
                    </NavLink>
                  );
                })}

              </div>

            </div>
          ))}

        </nav>

        {/* Sidebar Footer */}

        <div className="border-t border-slate-100 p-4">

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-500 hover:bg-slate-50"
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>

          {/* Real User Profile */}

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDEFE6] font-bold text-[#123B32]">
              {initials}
            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold text-slate-800">
                {userName}
              </p>

              <p className="text-xs text-slate-400">
                {roleLabel}
              </p>

            </div>

          </div>

        </div>

      </aside>

      {/* Main Application */}

      <div className="min-h-screen lg:pl-64">

        {/* Header */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                setMobileMenuOpen(true);
              }}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>

              <h2 className="text-lg font-bold text-slate-800">
                {currentPage}
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                PropertyCare LK / Workspace
              </p>

            </div>

          </div>

          {/* Header Actions */}

          <div className="flex items-center gap-3 md:gap-5">

            <button
              type="button"
              aria-label="Search"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 sm:block"
            >
              <Search size={20} />
            </button>

            <NavLink
              to="/notifications"
              aria-label={notificationLabel}
              title={notificationLabel}
              onClick={() => setProfileOpen(false)}
              className={({ isActive }) =>
                `relative rounded-lg p-2 transition ${
                  isActive
                    ? "bg-[#E9F4EF] text-[#123B32]"
                    : "text-slate-500 hover:bg-slate-100"
                }`
              }
            >
              <Bell size={20} />

              {!notificationError && unreadCount !== undefined && unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1D6B55] px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </NavLink>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* Profile Dropdown */}

            <div
              className="relative"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setProfileOpen(false);
                }
              }}
            >

              <button
                type="button"
                aria-label="Account profile"
                aria-expanded={profileOpen}
                aria-controls="account-dropdown"
                onClick={() => {
                  setLogoutError("");
                  setProfileOpen((previous) => !previous);
                }}
                className="relative z-40 flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50"
              >

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9F4EF] text-sm font-bold text-[#123B32]">
                  {initials}
                </div>

                <div className="hidden text-left md:block">

                  <p className="max-w-40 truncate text-sm font-semibold">
                    {userName}
                  </p>

                  <p className="text-xs text-slate-400">
                    {roleLabel}
                  </p>

                </div>

                <ChevronDown
                  size={16}
                  className={`hidden text-slate-400 transition-transform md:block ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />

              </button>

              {profileOpen && (
                <>

                  {/* Close Dropdown Overlay */}

                  <button
                    type="button"
                    aria-label="Close profile dropdown"
                    tabIndex={-1}
                    onClick={() => setProfileOpen(false)}
                    className="fixed inset-0 z-30 cursor-default"
                  />

                  {/* Dropdown Content */}

                  <div
                    id="account-dropdown"
                    className="absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                  >

                    {/* Account Details */}

                    <div className="border-b border-slate-100 p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E9F4EF] font-bold text-[#123B32]">
                          {initials}
                        </div>

                        <div className="min-w-0">

                          <p className="truncate text-sm font-bold text-slate-800">
                            {userName}
                          </p>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {userEmail}
                          </p>

                          <p className="mt-1 text-xs font-medium text-[#1D6B55]">
                            {roleLabel}
                          </p>

                        </div>

                      </div>

                    </div>

                    {/* Account Settings */}

                    <div className="p-2">

                      <NavLink
                        to="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        <Settings size={18} />

                        Account Settings
                      </NavLink>

                    </div>

                    {/* Logout Section */}

                    <div className="border-t border-slate-100 p-2">

                      {logoutError && (
                        <div
                          role="alert"
                          className="mb-2 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-600"
                        >
                          <AlertCircle
                            size={16}
                            className="shrink-0"
                          />

                          {logoutError}
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={loggingOut}
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >

                        {loggingOut ? (
                          <>
                            <LoaderCircle
                              size={18}
                              className="animate-spin"
                            />

                            Signing out...
                          </>
                        ) : (
                          <>
                            <LogOut size={18} />

                            Sign Out
                          </>
                        )}

                      </button>

                    </div>

                  </div>

                </>
              )}

            </div>

          </div>

        </header>

        {/* Mobile Navigation */}

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">

            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-slate-950/40"
            />

            <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">

              <div className="flex h-20 shrink-0 items-center justify-between border-b px-5">

                <div className="flex items-center gap-2">

                  <Building2 className="text-[#123B32]" />

                  <span className="font-bold text-[#123B32]">
                    PropertyCare LK
                  </span>

                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={22} />
                </button>

              </div>

              <nav className="flex-1 space-y-7 overflow-y-auto p-4">

                {visibleNavigation.map((group) => (
                  <div key={group.title}>

                    <p className="mb-3 px-3 text-[10px] font-bold tracking-wider text-slate-400">
                      {group.title}
                    </p>

                    <div className="space-y-1">

                      {group.items.map((item) => {
                        const Icon = item.icon;

                        return (
                          <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/"}
                            onClick={() =>
                              setMobileMenuOpen(false)
                            }
                            className={({ isActive }) =>
                              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                                isActive
                                  ? "bg-[#E9F4EF] font-semibold text-[#123B32]"
                                  : "text-slate-500 hover:bg-slate-50"
                              }`
                            }
                          >
                            <Icon size={19} />

                            {item.name}
                          </NavLink>
                        );
                      })}

                    </div>

                  </div>
                ))}

                <NavLink
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 hover:bg-slate-50"
                >
                  <Settings size={19} />

                  Settings
                </NavLink>

              </nav>

              {/* Mobile User Profile */}

              <div className="border-t border-slate-100 p-4">

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9F4EF] font-bold text-[#123B32]">
                    {initials}
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold">
                      {userName}
                    </p>

                    <p className="text-xs text-slate-400">
                      {roleLabel}
                    </p>

                  </div>

                </div>

                {logoutError && (
                  <p
                    role="alert"
                    className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-600"
                  >
                    {logoutError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => void handleLogout()}
                  className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  {loggingOut ? (
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />
                  ) : (
                    <LogOut size={19} />
                  )}

                  {loggingOut
                    ? "Signing out..."
                    : "Sign Out"}
                </button>

              </div>

            </aside>

          </div>
        )}

        {/* Page Content */}

        <main className="mx-auto w-full max-w-[1600px] p-4 md:p-8">

          <Outlet />

        </main>

      </div>

    </div>
  );
}
