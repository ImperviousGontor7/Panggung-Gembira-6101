import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context";

const inputClassName =
  "w-full rounded-xl border border-[#f2e3d0]/10 bg-[#100904]/65 px-4 py-3 text-sm text-[#f2e3d0] outline-none transition placeholder:text-[#f2e3d0]/25 hover:border-[#f2e3d0]/20 focus:border-[#c79535]/65 focus:ring-2 focus:ring-[#c79535]/10";

const primaryButtonClassName =
  "flex w-full items-center justify-center rounded-xl bg-[#c79535] px-4 py-3 text-sm font-semibold text-[#170e07] transition hover:bg-[#d2a34b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3a419] focus-visible:ring-offset-2 focus-visible:ring-offset-[#19110b] disabled:cursor-not-allowed disabled:opacity-60";

export default function Login() {
  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!authLoading && user) {
      const nextPath =
        user.role === "SUPER_ADMIN" || user.role === "ADMIN"
          ? "/admin"
          : "/";

      navigate(nextPath, { replace: true });
    }
  }, [authLoading, user, navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      const result = await login(form.email, form.password);
      const nextPath =
        result?.user?.role === "SUPER_ADMIN" || result?.user?.role === "ADMIN"
          ? "/admin"
          : "/";

      navigate(nextPath, { replace: true });
    } catch (error) {
      setMessage(
        error?.response?.data?.message ||
          "Login gagal. Periksa email dan password kamu.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d5ad68]/75">
          Welcome Back
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#f2e3d0] sm:text-[28px]">
          Masuk ke akun
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#f2e3d0]/55">
          Masukkan email dan password untuk melanjutkan.
        </p>
      </div>

      {message && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-300/15 bg-red-400/[0.06] px-4 py-3 text-sm leading-5 text-red-200"
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-xs font-medium text-[#f2e3d0]/75"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            className={inputClassName}
            autoComplete="email"
            autoCapitalize="none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-xs font-medium text-[#f2e3d0]/75"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Masukkan password"
            className={inputClassName}
            autoComplete="current-password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting || authLoading}
          className={`${primaryButtonClassName} mt-2`}
        >
          {submitting ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-[#f2e3d0]/50">
        Belum punya akun?{" "}
        <Link
          to="/register"
          className="font-semibold text-[#d5ad68] underline decoration-[#d5ad68]/30 underline-offset-4 transition hover:text-[#edc77f] hover:decoration-[#edc77f]"
        >
          Daftar
        </Link>
      </p>
    </div>
  );
}
