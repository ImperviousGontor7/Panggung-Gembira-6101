import {
  FiActivity,
  FiArrowUpRight,
  FiCreditCard,
  FiKey,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";

const STAT_CARDS = [
  {
    label: "Total Users",
    icon: FiUsers,
    note: "Menunggu integrasi data",
  },
  {
    label: "Active Members",
    icon: FiShield,
    note: "Menunggu integrasi data",
  },
  {
    label: "Licenses Issued",
    icon: FiKey,
    note: "Menunggu integrasi data",
  },
  {
    label: "Transactions",
    icon: FiCreditCard,
    note: "Menunggu integrasi data",
  },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Good morning";
  if (hour < 15) return "Good afternoon";
  if (hour < 19) return "Good evening";
  return "Good night";
}

function getInitials(user) {
  const source = user?.fullName || user?.username || user?.email || "Admin";
  return source
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function PanelHeading({ eyebrow, title, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#c89b55]">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-base font-semibold text-white sm:text-lg">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function ChartPlaceholder({ title, eyebrow, icon: Icon }) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-5 sm:p-6">
      <PanelHeading eyebrow={eyebrow} title={title} />
      <div className="relative mt-6 flex min-h-[21rem] flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/[0.09] bg-black/10 px-5 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 space-y-10 px-5 pt-7">
          <div className="border-t border-white/[0.045]" />
          <div className="border-t border-white/[0.045]" />
          <div className="border-t border-white/[0.045]" />
          <div className="border-t border-white/[0.045]" />
        </div>
        <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#c89b55]/20 bg-[#c89b55]/[0.08] text-[#c89b55]">
          <Icon className="h-5 w-5" />
        </div>
        <p className="relative mt-4 text-sm font-semibold text-white/75">Analytics data not connected</p>
        <p className="relative mt-1.5 max-w-xs text-xs leading-5 text-white/35">
          Grafik akan menampilkan data aktual setelah endpoint analytics diintegrasikan.
        </p>
        <span className="relative mt-4 rounded-full border border-white/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/30">
          Awaiting data source
        </span>
      </div>
    </section>
  );
}

function StatCard({ item }) {
  const Icon = item.icon;
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-4 transition duration-200 hover:border-[#c89b55]/25 hover:bg-[#21170e] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-white/50">{item.label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c89b55]/15 bg-[#c89b55]/[0.07] text-[#c89b55]">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-white/85">—</p>
      <p className="mt-1.5 text-[10px] text-white/30">{item.note}</p>
    </article>
  );
}

function AdminProfileCard({ user }) {
  const active = user?.status === "ACTIVE" && user?.isActive === true;
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-5">
      <PanelHeading eyebrow="Account Overview" title="Administrator Profile" />
      <div className="mt-5 flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#c89b55]/25 bg-[#c89b55]/10 text-sm font-bold text-[#f0c777]">
          {getInitials(user)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white/90">
            {user?.fullName || user?.username || "Administrator"}
          </p>
          <p className="mt-1 truncate text-[11px] text-white/40">{user?.email || "Email tidak tersedia"}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
          <p className="text-[9px] uppercase tracking-[0.16em] text-white/30">Role</p>
          <p className="mt-1.5 text-xs font-bold text-[#e3b85f]">{user?.role || "—"}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
          <p className="text-[9px] uppercase tracking-[0.16em] text-white/30">Status</p>
          <p className={`mt-1.5 text-xs font-bold ${active ? "text-emerald-300" : "text-white/55"}`}>
            {user?.status || "Unknown"}
          </p>
        </div>
      </div>
    </section>
  );
}

function AccessCard({ isAdmin }) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-5">
      <PanelHeading eyebrow="Access Control" title="Workspace Permissions" />
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-white/55">CMS access</span>
          <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300">Enabled</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-white/55">License generation</span>
          <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${isAdmin ? "border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300" : "border-white/10 bg-white/[0.04] text-white/40"}`}>
            {isAdmin ? "Enabled" : "ADMIN only"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-white/55">Role assignment</span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/40">Restricted</span>
        </div>
      </div>
      <div className="mt-5 rounded-xl border border-[#c89b55]/15 bg-[#c89b55]/[0.05] p-3 text-[10px] leading-5 text-white/45">
        Hak akses ditentukan oleh role pada sesi akun dan tetap divalidasi oleh server.
      </div>
    </section>
  );
}

function QuickAction({ icon: Icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-black/10 p-3 text-left transition hover:border-[#c89b55]/25 hover:bg-white/[0.035]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c89b55]/[0.08] text-[#c89b55]">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-white/80">{title}</span>
        <span className="mt-1 block text-[10px] text-white/35">{description}</span>
      </span>
      <FiArrowUpRight className="h-4 w-4 shrink-0 text-white/25 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#e3b85f]" />
    </button>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="space-y-7 text-white">
      <section className="relative overflow-hidden rounded-2xl border border-[#c89b55]/15 bg-[linear-gradient(115deg,rgba(86,52,21,0.42),rgba(31,20,12,0.9)_54%,rgba(24,16,10,0.95))] p-5 sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full border border-[#c89b55]/10" />
        <div className="pointer-events-none absolute -right-4 -top-14 h-44 w-44 rounded-full border border-[#c89b55]/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e0b45c]">{today}</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {getGreeting()}, {user?.fullName || user?.username || "Administrator"}.
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-6 text-white/50 sm:text-sm">
              Welcome to your Impervious control center. Pantau pengelolaan platform dari satu tempat.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/55">Session active</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#c89b55]">Platform Snapshot</p>
            <h2 className="mt-1.5 text-base font-semibold text-white sm:text-lg">Overview</h2>
          </div>
          <span className="text-[10px] text-white/30">Live data integration pending</span>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 2xl:grid-cols-4">
          {STAT_CARDS.map((item) => <StatCard key={item.label} item={item} />)}
        </div>
      </section>

      <section className="grid gap-4 2xl:grid-cols-[minmax(0,1.5fr)_minmax(32rem,1fr)]">
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-1">
          <ChartPlaceholder title="Revenue Growth" eyebrow="Finance Analytics" icon={FiCreditCard} />
          <ChartPlaceholder title="Weekly Activity" eyebrow="Platform Engagement" icon={FiActivity} />
        </div>

        <div className="space-y-4">
          <AdminProfileCard user={user} />
          <AccessCard isAdmin={isAdmin} />
          <section className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-5">
            <PanelHeading eyebrow="Shortcuts" title="Quick Actions" />
            <div className="mt-4 space-y-2">
              {isAdmin && (
                <QuickAction
                  icon={FiKey}
                  title="Generate License Codes"
                  description="Buat kode dan QR aktivasi permanen"
                  onClick={() => navigate("/admin/licenses")}
                />
              )}
              <QuickAction
                icon={FiUsers}
                title="Account Profile"
                description="Lihat informasi akun yang sedang aktif"
                onClick={() => navigate("/profile")}
              />
            </div>
          </section>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1b120b]/85 p-5 sm:p-6">
        <PanelHeading
          eyebrow="Latest Updates"
          title="Recent Activity"
          action={<span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-white/35">Activity feed</span>}
        />
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.09] bg-black/10 px-5 py-9 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-white/35">
            <FiActivity className="h-4 w-4" />
          </span>
          <p className="mt-3 text-xs font-semibold text-white/65">No activity recorded yet</p>
          <p className="mt-1 max-w-sm text-[10px] leading-5 text-white/35">
            Riwayat aktivitas akan ditampilkan setelah audit log dan event backend dihubungkan ke dashboard.
          </p>
        </div>
      </section>
    </div>
  );
}
