import { useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FiActivity, FiBarChart2, FiBell, FiChevronDown, FiCreditCard,
  FiExternalLink, FiHome, FiKey, FiLogOut, FiMenu, FiMessageSquare,
  FiPlus, FiSearch, FiSettings, FiShield, FiUsers, FiUser, FiX,
} from "react-icons/fi";
import { useAuth } from "../context";

const NAV_GROUPS = [
  { label: "MAIN", items: [
    { label: "Dashboard", to: "/admin", icon: FiHome, end: true },
    { label: "Analytics", icon: FiBarChart2, comingSoon: true },
    { label: "Activity", icon: FiActivity, comingSoon: true },
  ] },
  { label: "FINANCE", items: [
    { label: "Revenue", icon: FiBarChart2, comingSoon: true },
    { label: "Transactions", icon: FiCreditCard, comingSoon: true },
    { label: "License Codes", to: "/admin/licenses", icon: FiKey, adminOnly: true },
  ] },
  { label: "ACCOUNT", items: [
    { label: "Users", to: "/admin/users", icon: FiUsers },
    { label: "Teams", icon: FiShield, comingSoon: true },
    { label: "Settings", to: "/settings", icon: FiSettings },
  ] },
];

function getInitials(user) {
  const source = user?.fullName || user?.username || user?.email || "Admin";
  return source.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}

function SidebarItem({ item, onNavigate }) {
  const Icon = item.icon;
  if (item.comingSoon) {
    return (
      <div className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/35" title="Fitur ini belum tersedia" aria-disabled="true">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1">{item.label}</span>
        <span className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/30">Soon</span>
      </div>
    );
  }
  return (
    <NavLink to={item.to} end={item.end} onClick={onNavigate} className={({ isActive }) => [
      "group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition duration-200",
      isActive ? "border-[#e3a419]/20 bg-[#e3a419]/12 font-semibold text-[#f3c66a] shadow-[inset_2px_0_0_#e3a419]" : "border-transparent text-white/55 hover:bg-white/[0.055] hover:text-white/90",
    ].join(" ")}>
      <Icon className="h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1">{item.label}</span>
      {item.label === "License Codes" && <span className="h-1.5 w-1.5 rounded-full bg-[#e3a419]" />}
    </NavLink>
  );
}

function Sidebar({ user, searchQuery, onNavigate, onLogout }) {
  const groups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.adminOnly && user?.role !== "ADMIN") return false;
        return !query || item.label.toLowerCase().includes(query);
      }),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery, user?.role]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 px-2 pb-7 pt-2">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e3a419]/35 bg-[#e3a419]/10 text-[#e3a419]"><FiShield className="h-5 w-5" /></div>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.18em] text-[#e3a419]">Impervious</p>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/35">Control Center</p>
        </div>
      </div>
      <div className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/25">Workspace</div>
      <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-1" aria-label="Admin navigation">
        {groups.length === 0 ? <p className="px-3 py-4 text-xs leading-5 text-white/35">Tidak ada menu yang cocok.</p> : groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-white/30">{group.label}</p>
            <div className="space-y-1">{group.items.map((item) => <SidebarItem key={item.label} item={item} onNavigate={onNavigate} />)}</div>
          </div>
        ))}
      </nav>
      <div className="mt-5 border-t border-white/[0.07] pt-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e3a419]/35 bg-[#e3a419]/12 text-xs font-bold text-[#f1c76e]">{getInitials(user)}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white/85">{user?.fullName || user?.username || "Administrator"}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-white/35">{user?.role || "USER"}</p>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="Signed in" />
        </div>
        <NavLink to="/" onClick={onNavigate} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs text-white/45 transition hover:bg-white/[0.05] hover:text-white/85"><FiExternalLink className="h-3.5 w-3.5" />Kembali ke website</NavLink>
        <button type="button" onClick={onLogout} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs text-white/45 transition hover:bg-red-400/[0.08] hover:text-red-200"><FiLogOut className="h-3.5 w-3.5" />Sign out</button>
      </div>
    </div>
  );
}

function EmptyPopover({ title, description, onClose }) {
  return (
    <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(30rem,calc(100vw-3rem))] rounded-2xl border border-white/10 bg-[#21160d] p-4 shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-white">{title}</p><button type="button" onClick={onClose} className="rounded-lg p-1.5 text-white/45 transition hover:bg-white/10 hover:text-white" aria-label="Tutup"><FiX className="h-4 w-4" /></button></div>
      <p className="mt-3 rounded-xl border border-dashed border-white/10 bg-black/15 px-3 py-5 text-center text-xs leading-5 text-white/40">{description}</p>
    </div>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePopover, setActivePopover] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const isDashboard = location.pathname === "/admin";
  const isUserManagement = location.pathname.startsWith("/admin/users");
  const canCreateLicense = user?.role === "ADMIN";
  const pageTitle = isDashboard
    ? "Dashboard"
    : isUserManagement
      ? "User Management"
      : "License Management";

  async function handleLogout() {
    try { await logout(); } finally { navigate("/", { replace: true }); }
  }
  function closeTransientUi() {
    setSidebarOpen(false);
    setActivePopover("");
    setProfileMenuOpen(false);
  }
  function togglePopover(name) {
    setProfileMenuOpen(false);
    setActivePopover((current) => current === name ? "" : name);
  }

  return (
    <div className="min-h-screen bg-[#100a06] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(227,164,25,0.08),transparent_38%),radial-gradient(ellipse_at_bottom_right,rgba(145,88,28,0.07),transparent_36%)]" />
      {sidebarOpen && <button type="button" className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] lg:hidden" aria-label="Tutup menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={["fixed inset-y-0 left-0 z-50 w-[27rem] border-r border-white/[0.07] bg-[#160f09]/95 p-5 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0", sidebarOpen ? "translate-x-0" : "-translate-x-full"].join(" ")}>
        <Sidebar user={user} searchQuery={searchQuery} onNavigate={closeTransientUi} onLogout={handleLogout} />
      </aside>

      <div className="relative min-h-screen lg:pl-[27rem]">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#100a06]/85 backdrop-blur-xl">
          <div className="flex min-h-[7.2rem] items-center gap-3 px-4 sm:px-6 xl:px-9">
            <button type="button" onClick={() => setSidebarOpen(true)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/70 transition hover:bg-white/[0.06] lg:hidden" aria-label="Buka menu"><FiMenu className="h-5 w-5" /></button>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c89b55]">Impervious / Admin</p>
              <h1 className="mt-1 truncate text-lg font-semibold tracking-tight text-white sm:text-xl">{pageTitle}</h1>
            </div>
            <label className="hidden w-full max-w-[27rem] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-white/40 transition focus-within:border-[#e3a419]/40 focus-within:bg-white/[0.055] md:flex">
              <FiSearch className="h-4 w-4 shrink-0" />
              <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search menu..." aria-label="Cari menu admin" className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/30" />
              <kbd className="shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[9px] text-white/25">MENU</kbd>
            </label>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="relative">
                <button type="button" onClick={() => togglePopover("notifications")} className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/60 transition hover:bg-white/[0.06] hover:text-white" aria-label="Notifications" aria-expanded={activePopover === "notifications"}><FiBell className="h-4 w-4" /></button>
                {activePopover === "notifications" && <EmptyPopover title="Notifications" description="Belum ada notifikasi baru. Aktivitas penting akan muncul di sini." onClose={() => setActivePopover("")} />}
              </div>
              <div className="relative hidden sm:block">
                <button type="button" onClick={() => togglePopover("messages")} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/60 transition hover:bg-white/[0.06] hover:text-white" aria-label="Messages" aria-expanded={activePopover === "messages"}><FiMessageSquare className="h-4 w-4" /></button>
                {activePopover === "messages" && <EmptyPopover title="Messages" description="Belum ada pesan. Fitur pesan akan tersedia pada pengembangan berikutnya." onClose={() => setActivePopover("")} />}
              </div>
              {canCreateLicense && <div className="relative ml-1">
                <button type="button" onClick={() => togglePopover("create")} className="flex h-10 items-center gap-2 rounded-xl bg-[#e3a419] px-3.5 text-xs font-bold text-[#1b1208] shadow-lg shadow-[#e3a419]/10 transition hover:bg-[#f0b82c] sm:px-4" aria-expanded={activePopover === "create"}><FiPlus className="h-4 w-4" /><span className="hidden sm:inline">Create New</span></button>
                {activePopover === "create" && <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 rounded-2xl border border-white/10 bg-[#21160d] p-2 shadow-2xl shadow-black/40"><button type="button" onClick={() => { closeTransientUi(); navigate("/admin/licenses"); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs text-white/80 transition hover:bg-white/[0.07]"><FiKey className="h-4 w-4 text-[#e3a419]" />Generate license codes</button></div>}
              </div>}
              <div className="relative ml-1 border-l border-white/10 pl-2 sm:pl-3">
                <button type="button" onClick={() => { setActivePopover(""); setProfileMenuOpen((open) => !open); }} className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-white/[0.06]" aria-label="Buka menu akun" aria-expanded={profileMenuOpen}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3a419]/35 bg-[#e3a419]/12 text-[10px] font-bold text-[#f1c76e]">{getInitials(user)}</span>
                  <span className="hidden max-w-28 text-left sm:block"><span className="block truncate text-[11px] font-semibold text-white/85">{user?.fullName || user?.username || "Admin"}</span><span className="mt-0.5 block text-[9px] uppercase tracking-[0.15em] text-white/35">{user?.role || "USER"}</span></span>
                  <FiChevronDown className="hidden h-3.5 w-3.5 text-white/35 sm:block" />
                </button>
                {profileMenuOpen && <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-52 rounded-2xl border border-white/10 bg-[#21160d] p-2 shadow-2xl shadow-black/40">
                  <button type="button" onClick={() => { closeTransientUi(); navigate("/profile"); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-white/70 transition hover:bg-white/[0.07] hover:text-white"><FiUser className="h-4 w-4" />Profile</button>
                  <button type="button" onClick={() => { closeTransientUi(); navigate("/settings"); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-white/70 transition hover:bg-white/[0.07] hover:text-white"><FiSettings className="h-4 w-4" />Settings</button>
                  <div className="my-1 border-t border-white/[0.08]" />
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-red-200/75 transition hover:bg-red-400/[0.08] hover:text-red-100"><FiLogOut className="h-4 w-4" />Sign out</button>
                </div>}
              </div>
            </div>
          </div>
          <div className="px-4 pb-3 md:hidden sm:px-6"><label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-white/40 focus-within:border-[#e3a419]/40"><FiSearch className="h-4 w-4 shrink-0" /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search menu..." aria-label="Cari menu admin" className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/30" /></label></div>
        </header>
        <main className="mx-auto w-full max-w-[160rem] px-4 py-6 sm:px-6 sm:py-8 xl:px-9 xl:py-9"><Outlet /></main>
      </div>
    </div>
  );
}
