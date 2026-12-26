import { useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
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
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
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
};

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const currentPage =
    pageTitles[location.pathname] || "Workspace";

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

          {navigation.map((group) => (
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

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDEFE6] font-bold text-[#123B32]">
              PC
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                Property Admin
              </p>

              <p className="text-xs text-slate-400">
                Administrator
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
              onClick={() => setMobileMenuOpen(true)}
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

          <div className="flex items-center gap-3 md:gap-5">

            <button
              aria-label="Search"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 sm:block"
            >
              <Search size={20} />
            </button>

            <NavLink
              to="/notifications"
              aria-label="Notifications"
              className={({ isActive }) =>
                `relative rounded-lg p-2 transition ${
                  isActive
                    ? "bg-[#E9F4EF] text-[#123B32]"
                    : "text-slate-500 hover:bg-slate-100"
                }`
              }
            >
              <Bell size={20} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
            </NavLink>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <button className="flex items-center gap-2">

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E9F4EF] text-sm font-bold text-[#123B32]">
                PC
              </div>

              <div className="hidden text-left md:block">
                <p className="text-sm font-semibold">
                  Property Admin
                </p>

                <p className="text-xs text-slate-400">
                  Administrator
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-slate-400 md:block"
              />
            </button>

          </div>
        </header>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">

            <button
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-slate-950/40"
            />

            <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">

              <div className="flex h-20 shrink-0 items-center justify-between border-b px-5">

                <div className="flex items-center gap-2">

                  <Building2 className="text-[#123B32]" />

                  <span className="font-bold text-[#123B32]">
                    PropertyCare LK
                  </span>

                </div>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={22} />
                </button>

              </div>

              <nav className="flex-1 space-y-7 overflow-y-auto p-4">

                {navigation.map((group) => (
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
                            onClick={() => setMobileMenuOpen(false)}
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
