
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9F8] p-5">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
