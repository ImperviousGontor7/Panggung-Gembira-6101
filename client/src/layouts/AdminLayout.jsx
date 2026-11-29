import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context";

const navItemClass = ({ isActive }) =>
  [
    "block rounded-xl px-4 py-3 text-sm font-medium transition",
    isActive
      ? "bg-[#c89b55] text-[#160e07]"
      : "bg-white/[0.04] text-white/65 hover:bg-white/[0.08] hover:text-white",
  ].join(" ");

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/", { replace: true });
    }
  }

  const canManageLicenses = ["SUPER_ADMIN", "ADMIN"].includes(user?.role);

  return (
    <div className="min-h-screen bg-[#120a05] text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur print:hidden">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#c89b55]">
              Impervious Generation
            </p>
            <h2 className="mt-3 text-lg font-semibold text-white">
              {user?.fullName || user?.username || "Administrator"}
            </h2>
            <p className="mt-1 text-xs text-white/45">{user?.role || "ADMIN"}</p>
          </div>

          <nav className="mt-5 space-y-2" aria-label="Admin navigation">
            {canManageLicenses && (
              <NavLink to="/admin/licenses" className={navItemClass}>
                License Codes
              </NavLink>
            )}
          </nav>

          <div className="mt-auto space-y-2 pt-6">
            <NavLink
              to="/"
              className="block rounded-xl border border-white/10 px-4 py-3 text-center text-sm text-white/65 transition hover:bg-white/[0.06] hover:text-white"
            >
              Kembali ke website
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/[0.09]"
            >
              Logout
            </button>
          </div>
        </aside>

        <main className="min-w-0 rounded-3xl border border-white/10 bg-white/[0.035] p-4 shadow-2xl backdrop-blur sm:p-6 lg:p-8 print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
