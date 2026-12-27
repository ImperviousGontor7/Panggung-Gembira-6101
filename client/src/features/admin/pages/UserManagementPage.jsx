import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiFilter,
  FiLoader,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../../../context";
import userApi from "../../../api/user.api.js";

const PAGE_SIZE = 20;
const USER_STATUSES = ["ACTIVE", "PENDING", "SUSPENDED", "BANNED"];

function getDisplayName(user) {
  return user?.fullName || user?.username || user?.email || "Unknown user";
}

function getInitials(user) {
  return getDisplayName(user)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || "Terjadi kesalahan. Coba lagi.";
}

function RoleBadge({ role }) {
  const styles = {
    ADMIN: "border-amber-300/25 bg-amber-300/10 text-amber-200",
    TEAM: "border-sky-300/20 bg-sky-300/10 text-sky-200",
    MEMBERSHIP: "border-violet-300/20 bg-violet-300/10 text-violet-200",
    USER: "border-white/10 bg-white/[0.05] text-white/55",
  };
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-[0.13em] ${styles[role] || styles.USER}`}>
      {role || "USER"}
    </span>
  );
}

function StatusBadge({ status, isActive }) {
  const active = status === "ACTIVE" && isActive === true;
  const styles = active
    ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
    : "border-orange-300/20 bg-orange-300/10 text-orange-200";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-300" : "bg-orange-300"}`} />
      {status || (isActive ? "ACTIVE" : "INACTIVE")}
    </span>
  );
}

function UserAvatar({ user }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e3a419]/20 bg-[#e3a419]/[0.09] text-xs font-bold text-[#e9bd69]">
      {user?.avatar ? (
        <img src={user.avatar} alt="" className="h-full w-full object-cover" />
      ) : getInitials(user)}
    </span>
  );
}

function UserDetailsModal({ user, currentUser, onClose, onSaved }) {
  const [role, setRole] = useState(user.role || "USER");
  const [status, setStatus] = useState(user.status || "ACTIVE");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isSelf = user.id === currentUser?.id;
  const isProtectedRole = user.role === "ADMIN" || user.role === "MEMBERSHIP";
  const canChangeRole = currentUser?.role === "ADMIN" && !isSelf && !isProtectedRole;
  const canChangeStatus =
    !isSelf &&
    user.role !== "ADMIN" &&
    !(currentUser?.role === "TEAM" && user.role === "TEAM");
  const hasChanges =
    (canChangeRole && role !== user.role) ||
    (canChangeStatus && status !== user.status);

  async function handleSave(event) {
    event.preventDefault();
    if (!hasChanges || saving) return;

    setSaving(true);
    setError("");
    setSuccessMessage("");

    const changes = {};
    if (canChangeRole && role !== user.role) changes.role = role;
    if (canChangeStatus && status !== user.status) {
      changes.status = status;
      changes.isActive = status === "ACTIVE";
    }

    try {
      const updated = await userApi.updateUser(user.id, changes);
      setSuccessMessage("Perubahan berhasil disimpan.");
      onSaved(updated);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="my-auto w-full max-w-xl rounded-3xl border border-white/10 bg-[#1a120b] p-5 shadow-2xl shadow-black/50 sm:p-7" role="dialog" aria-modal="true" aria-labelledby="user-details-title">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#e3a419]">Account management</p>
            <h2 id="user-details-title" className="mt-2 text-xl font-semibold text-white">User details</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-white/45 transition hover:bg-white/[0.06] hover:text-white" aria-label="Tutup detail"><FiX className="h-4 w-4" /></button>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <UserAvatar user={user} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{getDisplayName(user)}</p>
            <p className="mt-1 truncate text-xs text-white/40">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Username</p>
            <p className="mt-2 break-all text-xs font-medium text-white/80">{user.username || "—"}</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Joined</p>
            <p className="mt-2 text-xs font-medium text-white/80">{formatDate(user.createdAt)}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Account role</span>
              <div className="relative">
                <select value={role} onChange={(event) => setRole(event.target.value)} disabled={!canChangeRole} className="w-full appearance-none rounded-xl border border-white/10 bg-[#100a06] px-3.5 py-3 pr-9 text-xs text-white outline-none transition focus:border-[#e3a419]/50 disabled:cursor-not-allowed disabled:opacity-55">
                  <option value="USER">USER</option>
                  <option value="TEAM">TEAM</option>
                  {isProtectedRole && <option value={user.role}>{user.role}</option>}
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
              </div>
              {!canChangeRole && <p className="mt-1.5 text-[10px] leading-4 text-white/35">Role ini dikunci oleh kebijakan akses.</p>}
            </label>

            <label className="block">
              <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Account status</span>
              <div className="relative">
                <select value={status} onChange={(event) => setStatus(event.target.value)} disabled={!canChangeStatus} className="w-full appearance-none rounded-xl border border-white/10 bg-[#100a06] px-3.5 py-3 pr-9 text-xs text-white outline-none transition focus:border-[#e3a419]/50 disabled:cursor-not-allowed disabled:opacity-55">
                  {USER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
              </div>
              {!canChangeStatus && <p className="mt-1.5 text-[10px] leading-4 text-white/35">Akun ini tidak dapat diubah statusnya dari sesi ini.</p>}
            </label>
          </div>

          {isSelf && <p className="rounded-xl border border-amber-300/15 bg-amber-300/[0.06] p-3 text-[10px] leading-5 text-amber-100/70">Akun yang sedang digunakan dilindungi agar operator tidak mengunci aksesnya sendiri.</p>}
          {user.role === "ADMIN" && <p className="rounded-xl border border-amber-300/15 bg-amber-300/[0.06] p-3 text-[10px] leading-5 text-amber-100/70">Akun ADMIN pemilik dilindungi dari perubahan melalui User Management.</p>}
          {currentUser?.role === "TEAM" && user.role === "TEAM" && <p className="rounded-xl border border-sky-300/15 bg-sky-300/[0.06] p-3 text-[10px] leading-5 text-sky-100/70">TEAM tidak dapat mengubah status akun TEAM lainnya.</p>}
          {user.role === "MEMBERSHIP" && <p className="rounded-xl border border-violet-300/15 bg-violet-300/[0.06] p-3 text-[10px] leading-5 text-violet-100/70">Role MEMBERSHIP hanya diperoleh melalui aktivasi lisensi yang sah.</p>}

          {error && <p role="alert" className="rounded-xl border border-red-300/15 bg-red-300/[0.06] p-3 text-xs text-red-200">{error}</p>}
          {successMessage && <p role="status" className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] p-3 text-xs text-emerald-200">{successMessage}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-white/60 transition hover:bg-white/[0.05] hover:text-white">Close</button>
            <button type="submit" disabled={!hasChanges || saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e3a419] px-4 py-2.5 text-xs font-bold text-[#1b1208] transition hover:bg-[#f0b82c] disabled:cursor-not-allowed disabled:opacity-40">
              {saving ? <FiLoader className="h-3.5 w-3.5 animate-spin" /> : <FiCheck className="h-3.5 w-3.5" />}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const loadUsers = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++requestIdRef.current;
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");

    const params = {
      page,
      limit: PAGE_SIZE,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(activeFilter === "active" ? { isActive: true } : {}),
      ...(activeFilter === "inactive" ? { isActive: false } : {}),
    };

    try {
      const result = await userApi.getUsers(params);
      if (requestId !== requestIdRef.current) return;
      setUsers(Array.isArray(result?.items) ? result.items : []);
      setPagination(result?.pagination || { page, limit: PAGE_SIZE, total: 0, totalPages: 0 });
    } catch (requestError) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(requestError));
      setUsers([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [page, debouncedSearch, role, status, activeFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => () => {
    requestIdRef.current += 1;
  }, []);

  const rangeLabel = useMemo(() => {
    if (!pagination.total) return "0 accounts";
    const first = (pagination.page - 1) * pagination.limit + 1;
    const last = Math.min(pagination.page * pagination.limit, pagination.total);
    return `${first}–${last} of ${pagination.total}`;
  }, [pagination]);

  function handleFilterChange(setter, value) {
    setter(value);
    setPage(1);
  }

  function handleSaved(updatedUser) {
    setUsers((current) => current.map((item) => item.id === updatedUser.id ? updatedUser : item));
    setSelectedUser(updatedUser);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#e3a419]">Account / Directory</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">User Management</h2>
          <p className="mt-2 max-w-2xl text-xs leading-6 text-white/45">Cari akun, tinjau role dan status, lalu kelola akses sesuai kebijakan Impervious.</p>
        </div>
        <button type="button" onClick={() => loadUsers({ silent: true })} disabled={loading || refreshing} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-xs font-semibold text-white/65 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40 xl:self-auto">
          <FiRefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />Refresh
        </button>
      </header>

      <section className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e3a419]/20 bg-[#e3a419]/[0.08] text-[#e3a419]"><FiUsers className="h-4 w-4" /></span>
            <div><p className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/35">Matching accounts</p><p className="mt-1 text-xl font-semibold tabular-nums text-white">{loading ? "—" : pagination.total.toLocaleString("id-ID")}</p></div>
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-300/[0.07] text-sky-200"><FiShield className="h-4 w-4" /></span>
            <div><p className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/35">Current operator</p><p className="mt-1 text-sm font-semibold text-white">{currentUser?.fullName || currentUser?.username || "CMS Operator"}</p><p className="mt-0.5 text-[9px] font-bold tracking-[0.14em] text-sky-200/70">{currentUser?.role || "—"}</p></div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
        <div className="border-b border-white/[0.07] p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-black/15 px-3.5 py-3 text-white/40 focus-within:border-[#e3a419]/40">
              <FiSearch className="h-4 w-4 shrink-0" />
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search username, name, or email..." className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/30" aria-label="Cari pengguna" />
              {search && <button type="button" onClick={() => setSearch("")} aria-label="Hapus pencarian" className="text-white/35 hover:text-white"><FiX className="h-3.5 w-3.5" /></button>}
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:w-auto">
              <label className="relative">
                <span className="sr-only">Filter role</span>
                <select value={role} onChange={(event) => handleFilterChange(setRole, event.target.value)} className="w-full appearance-none rounded-xl border border-white/10 bg-[#100a06] px-3 py-3 pr-8 text-[10px] font-semibold text-white/65 outline-none focus:border-[#e3a419]/40"><option value="">All roles</option><option value="ADMIN">ADMIN</option><option value="TEAM">TEAM</option><option value="MEMBERSHIP">MEMBERSHIP</option><option value="USER">USER</option></select>
                <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-white/35" />
              </label>
              <label className="relative">
                <span className="sr-only">Filter status</span>
                <select value={status} onChange={(event) => handleFilterChange(setStatus, event.target.value)} className="w-full appearance-none rounded-xl border border-white/10 bg-[#100a06] px-3 py-3 pr-8 text-[10px] font-semibold text-white/65 outline-none focus:border-[#e3a419]/40"><option value="">All status</option>{USER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}</select>
                <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-white/35" />
              </label>
              <label className="relative col-span-2 sm:col-span-1">
                <span className="sr-only">Filter active state</span>
                <select value={activeFilter} onChange={(event) => handleFilterChange(setActiveFilter, event.target.value)} className="w-full appearance-none rounded-xl border border-white/10 bg-[#100a06] px-3 py-3 pr-8 text-[10px] font-semibold text-white/65 outline-none focus:border-[#e3a419]/40"><option value="">All activity</option><option value="active">Active accounts</option><option value="inactive">Inactive accounts</option></select>
                <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-white/35" />
              </label>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/35">
            <span className="inline-flex items-center gap-1.5"><FiFilter className="h-3 w-3" />Results: {rangeLabel}</span>
            <span>Newest accounts first</span>
          </div>
        </div>

        {error && <div role="alert" className="m-4 flex items-start gap-2 rounded-xl border border-red-300/15 bg-red-300/[0.06] p-3 text-xs text-red-200"><FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></div>}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-black/10">
              <tr className="border-b border-white/[0.07] text-[9px] font-bold uppercase tracking-[0.16em] text-white/30">
                <th className="px-5 py-3.5">User</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Member since</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.055]">
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-14 text-center"><span className="inline-flex items-center gap-2 text-xs text-white/45"><FiLoader className="h-4 w-4 animate-spin" />Loading user directory...</span></td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-14 text-center"><span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/30"><FiUser className="h-4 w-4" /></span><p className="mt-3 text-xs font-semibold text-white/60">No users found</p><p className="mt-1 text-[10px] text-white/30">Coba ubah kata kunci atau filter pencarian.</p></td></tr>
              ) : users.map((item) => (
                <tr key={item.id} className="transition hover:bg-white/[0.025]">
                  <td className="px-5 py-3.5"><div className="flex min-w-0 items-center gap-3"><UserAvatar user={item} /><div className="min-w-0"><p className="max-w-[15rem] truncate text-xs font-semibold text-white/85">{getDisplayName(item)}</p><p className="mt-1 max-w-[15rem] truncate text-[10px] text-white/35">{item.email}</p></div></div></td>
                  <td className="px-4 py-3.5"><RoleBadge role={item.role} /></td>
                  <td className="px-4 py-3.5"><StatusBadge status={item.status} isActive={item.isActive} /></td>
                  <td className="px-4 py-3.5 text-[10px] text-white/45">{formatDate(item.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right"><button type="button" onClick={() => setSelectedUser(item)} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-white/55 transition hover:border-[#e3a419]/30 hover:bg-[#e3a419]/[0.06] hover:text-[#f3c66a]">Manage</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-white/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-[10px] text-white/35">Page {pagination.page || 1} of {Math.max(pagination.totalPages || 0, 1)}</p>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={loading || page <= 1} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-white/55 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-30"><FiArrowLeft className="h-3 w-3" />Previous</button>
            <button type="button" onClick={() => setPage((value) => Math.min(pagination.totalPages || 1, value + 1))} disabled={loading || page >= (pagination.totalPages || 1)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-white/55 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-30">Next<FiArrowRight className="h-3 w-3" /></button>
          </div>
        </footer>
      </section>

      {selectedUser && <UserDetailsModal user={selectedUser} currentUser={currentUser} onClose={() => setSelectedUser(null)} onSaved={handleSaved} />}
    </div>
  );
}
