import { Link, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";

export default function AdminRoute() {
  const { user } = useAuth();
  if (user?.role === "admin" && user.isActive) return <Outlet />;

  return (
    <section className="mx-auto my-12 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <ShieldAlert size={40} className="mx-auto text-amber-600" />
      <h1 className="mt-4 text-xl font-bold text-[#123B32]">Access denied</h1>
      <p className="mt-2 text-sm text-slate-500">Only administrators can manage user accounts.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white">Return to Dashboard</Link>
    </section>
  );
}
