import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";

function formatDate(value) {
  if (!value) return "Belum tersedia";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Belum tersedia";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/2.5 p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
        {label}
      </p>

      <p className="mt-2 wrap-break-word text-sm font-semibold text-white/90">
        {value || "Belum diatur"}
      </p>
    </div>
  );
}

export default function AccountPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleBack = () => {
    const historyIndex = window.history.state?.idx;

    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
      return;
    }

    navigate("/");
  };

  const displayName =
    user?.fullName || user?.username || user?.email || "User";

  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  const isActive =
    user?.status === "ACTIVE" && user?.isActive === true;

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={handleBack}
        aria-label="Kembali ke halaman sebelumnya"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-semibold text-white/70 transition hover:border-marigold/40 hover:bg-marigold/10 hover:text-marigold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-offset-2 focus-visible:ring-offset-[#170e07]"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ←
        </span>
        Kembali
      </button>

      {/* PROFILE CARD */}
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-xl">
        <div className="h-28 bg-linear-to-r from-cocoa via-[#6b4210] to-[#170e07] sm:h-36" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#170e07] bg-marigold text-3xl font-black text-[#170e07] sm:h-28 sm:w-28">
                {user.avatar && !avatarFailed ? (
                  <img
                    src={user.avatar}
                    alt={`${displayName} avatar`}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>

              <div className="min-w-0 pb-1">
                <h2 className="truncate text-xl font-bold text-white sm:text-2xl">
                  {displayName}
                </h2>

                <p className="mt-1 truncate text-xs text-white/45 sm:text-sm">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:pb-2">
              <span className="rounded-full border border-marigold/25 bg-marigold/10 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-marigold">
                {user.role || "USER"}
              </span>

              <span
                className={[
                  "rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-wider",
                  isActive
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
                    : "border-red-400/20 bg-red-400/10 text-red-400",
                ].join(" ")}
              >
                {isActive ? "Active" : user.status || "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ACCOUNT INFORMATION */}
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-8">
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-marigold">
            ACCOUNT DETAILS
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-white/45">
            Information associated with your Impervious account.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailItem
            label="Username"
            value={user.username}
          />

          <DetailItem
            label="Full Name"
            value={user.fullName}
          />

          <DetailItem
            label="Email Address"
            value={user.email}
          />

          <DetailItem
            label="Account Role"
            value={user.role}
          />

          <DetailItem
            label="Account Status"
            value={user.status}
          />

          <DetailItem
            label="Member Since"
            value={formatDate(user.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(user.updatedAt)}
          />
        </div>
      </section>

      {/* ABOUT */}
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-marigold">
          ABOUT ME
        </p>

        <h2 className="mt-2 text-xl font-bold text-white">
          Personal Biography
        </h2>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-white/65">
          {user.bio || "Belum ada deskripsi pribadi."}
        </p>
      </section>
    </div>
  );
}