
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";
import { updateMyProfile } from "../../../api/account.api.js";

const SETTINGS_TABS = [
  { id: "profile", label: "Profile" },
  { id: "security", label: "Security" },
  { id: "preferences", label: "Preferences" },
];

const INPUT_CLASS =
  "mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-marigold/50 focus:ring-1 focus:ring-marigold/30";

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-marigold">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-white/45">
        {description}
      </p>
    </div>
  );
}

function SettingCard({ children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
      {children}
    </section>
  );
}

function StatusLabel({ children }) {
  return (
    <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
      {children}
    </span>
  );
}

function FormField({ label, name, value, onChange, placeholder, required = false }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="text-xs font-semibold text-white/65"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={INPUT_CLASS}
      />
    </div>
  );
}

// ======================================================
// PROFILE SETTINGS
// ======================================================

function ProfileSettings({ user, setUser, refreshUser }) {
  const [form, setForm] = useState({
    username: user?.username ?? "",
    fullName: user?.fullName ?? "",
    avatar: user?.avatar ?? "",
    bio: user?.bio ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  // Sinkronisasi apabila data Auth Context berubah.
  useEffect(() => {
    setForm({
      username: user?.username ?? "",
      fullName: user?.fullName ?? "",
      avatar: user?.avatar ?? "",
      bio: user?.bio ?? "",
    });
  }, [
    user?.username,
    user?.fullName,
    user?.avatar,
    user?.bio,
  ]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);

    setFeedback({
      type: "",
      message: "",
    });

    const changes = {
      username: form.username.trim(),
      fullName: form.fullName.trim() || null,
      avatar: form.avatar.trim() || null,
      bio: form.bio.trim() || null,
    };

    try {
      const updatedUser = await updateMyProfile(changes);

      // Perbarui Auth Context dari response backend.
      setUser(updatedUser);

      // Sinkronisasi ulang dengan /auth/me.
      // Update sudah berhasil meskipun refresh tambahan gagal.
      try {
        await refreshUser();
      } catch {
        // Data response update tetap digunakan.
      }

      setFeedback({
        type: "success",
        message: "Profil berhasil diperbarui.",
      });
    } catch (error) {
      const message =
        error?.response?.data?.details?.[0]?.message ||
        error?.response?.data?.message ||
        "Profil gagal diperbarui. Silakan coba kembali.";

      setFeedback({
        type: "error",
        message,
      });
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setForm({
      username: user?.username ?? "",
      fullName: user?.fullName ?? "",
      avatar: user?.avatar ?? "",
      bio: user?.bio ?? "",
    });

    setFeedback({
      type: "",
      message: "",
    });
  }

  return (
    <div className="space-y-5">
      <SettingCard>
        <SectionHeading
          eyebrow="Account Information"
          title="Registered Information"
          description="Your registered email and account role."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["Email Address", user?.email],
            ["Account Role", user?.role],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-black/20 p-4"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                {label}
              </p>

              <p className="mt-2 wrap-break-word text-sm font-semibold text-white/85">
                {value || "Not provided"}
              </p>
            </div>
          ))}
        </div>
      </SettingCard>

      <SettingCard>
        <SectionHeading
          eyebrow="Profile Settings"
          title="Edit Profile"
          description="Update your personal information and profile appearance."
        />

        <form onSubmit={handleSubmit} className="space-y-5">
          <FormField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Your username"
            required
          />

          <FormField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Your full name"
          />

          <FormField
            label="Avatar URL"
            name="avatar"
            value={form.avatar}
            onChange={handleChange}
            placeholder="https://example.com/avatar.png"
          />

          <div>
            <label
              htmlFor="bio"
              className="text-xs font-semibold text-white/65"
            >
              Biography
            </label>

            <textarea
              id="bio"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={5}
              placeholder="Write something about yourself..."
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          {feedback.message && (
            <div
              role="status"
              aria-live="polite"
              className={[
                "rounded-xl border p-3 text-sm",
                feedback.type === "success"
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-red-400/20 bg-red-400/10 text-red-300",
              ].join(" ")}
            >
              {feedback.message}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/60 transition hover:bg-white/10 disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={saving || !form.username.trim()}
              className="rounded-xl bg-marigold px-6 py-3 text-sm font-bold text-[#170e07] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </SettingCard>
    </div>
  );
}

// ======================================================
// SECURITY SETTINGS
// ======================================================

function SecuritySettings() {
  return (
    <SettingCard>
      <SectionHeading
        eyebrow="Security Settings"
        title="Account Security"
        description="Manage your password and account protection."
      />

      <div className="space-y-4">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <h3 className="text-sm font-semibold text-white">
            Password Management
          </h3>
          <p className="mt-1 text-xs leading-5 text-white/45">
            Change your account password securely.
          </p>
          <div className="mt-3">
            <StatusLabel>Coming soon</StatusLabel>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <h3 className="text-sm font-semibold text-white">
            Login Sessions
          </h3>
          <p className="mt-1 text-xs leading-5 text-white/45">
            Review and manage your active sessions.
          </p>
          <div className="mt-3">
            <StatusLabel>Coming soon</StatusLabel>
          </div>
        </div>
      </div>
    </SettingCard>
  );
}

// ======================================================
// PREFERENCES SETTINGS
// ======================================================

function PreferencesSettings() {
  return (
    <SettingCard>
      <SectionHeading
        eyebrow="Preferences"
        title="Personal Preferences"
        description="Customize your Impervious experience."
      />

      <div className="space-y-4">
        {[
          {
            title: "Appearance",
            description: "Choose Light, Dark, or System theme.",
          },
          {
            title: "Language",
            description: "Choose your preferred interface language.",
          },
          {
            title: "Notifications",
            description: "Manage your notification preferences.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-white/10 bg-black/20 p-4"
          >
            <h3 className="text-sm font-semibold text-white">
              {item.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-white/45">
              {item.description}
            </p>
            <div className="mt-3">
              <StatusLabel>Coming soon</StatusLabel>
            </div>
          </div>
        ))}
      </div>
    </SettingCard>
  );
}

// ======================================================
// SETTINGS PAGE
// ======================================================

export default function SettingsPage() {
  const {
    user,
    setUser,
    refreshUser,
  } = useAuth();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");

  const handleBack = () => {
    const historyIndex = window.history.state?.idx;

    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
      return;
    }

    navigate("/profile");
  };

  if (!user) return null;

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

      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-marigold">
          IMPERVIOUS / SETTINGS
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Settings
        </h2>

        <p className="mt-2 text-sm text-white/45">
          Manage your account and personal preferences.
        </p>
      </header>

      <div
        className="flex flex-wrap gap-2 border-b border-white/10 pb-4"
        role="tablist"
        aria-label="Settings categories"
      >
        {SETTINGS_TABS.map((tab) => {
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={[
                "rounded-xl px-4 py-3 text-sm font-semibold transition",
                active
                  ? "bg-marigold text-[#170e07]"
                  : "border border-white/10 bg-white/[0.035] text-white/60 hover:bg-white/10 hover:text-white",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {activeTab === "profile" && (
          <ProfileSettings
            user={user}
            setUser={setUser}
            refreshUser={refreshUser}
          />
        )}

        {activeTab === "security" && <SecuritySettings />}

        {activeTab === "preferences" && <PreferencesSettings />}
      </div>
    </div>
  );
}
