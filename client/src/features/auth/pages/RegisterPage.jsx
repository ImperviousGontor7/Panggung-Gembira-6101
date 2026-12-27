import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context";

const inputClassName =
  "w-full rounded-xl border border-[#f2e3d0]/10 bg-[#100904]/65 px-4 py-3 text-[clamp(0.95rem,0.85rem+0.3vw,1.12rem)] text-[#f2e3d0] outline-none transition placeholder:text-[#f2e3d0]/30 hover:border-[#f2e3d0]/20 focus:border-[#c79535]/65 focus:ring-2 focus:ring-[#c79535]/10";

const primaryButtonClassName =
  "flex w-full items-center justify-center rounded-xl bg-[#c79535] px-4 py-3 text-[clamp(0.95rem,0.85rem+0.3vw,1.12rem)] font-semibold text-[#170e07] transition hover:bg-[#d2a34b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3a419] focus-visible:ring-offset-2 focus-visible:ring-offset-[#19110b] disabled:cursor-not-allowed disabled:opacity-60";

export default function Register() {
  const navigate = useNavigate();
  const { register, user, loading: authLoading } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!authLoading && user) {
      const nextPath =
        ["ADMIN", "TEAM"].includes(user.role)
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

    if (form.password !== form.confirmPassword) {
      setMessage("Password dan konfirmasi password tidak sama.");
      return;
    }

    setSubmitting(true);

    try {
      await register(form.username, form.email, form.password);
      navigate("/", { replace: true });
    } catch (error) {
      setMessage(
        error?.response?.data?.message ||
          "Registrasi gagal. Coba periksa data yang kamu isi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[clamp(0.78rem,0.68rem+0.3vw,0.95rem)] font-semibold uppercase tracking-[0.22em] text-[#d5ad68]/80">
          Create Account
        </p>
        <h1 className="mt-2 text-[clamp(1.8rem,1.45rem+1.15vw,2.45rem)] font-semibold tracking-tight text-antiquewhite">
          Buat akun
        </h1>
        <p className="mt-2 text-[clamp(0.95rem,0.84rem+0.35vw,1.12rem)] leading-7 text-antiquewhite/65/65">
          Lengkapi data berikut untuk membuat akun Impervious Generation.
        </p>
      </div>

      {message && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-300/15 bg-red-400/6 px-4 py-3 text-[clamp(0.88rem,0.8rem+0.25vw,1rem)] leading-6 text-red-200"
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="register-username"
            className="mb-2 block text-[clamp(0.88rem,0.8rem+0.25vw,1rem)] font-medium text-antiquewhite/80"
          >
            Username
          </label>
          <input
            id="register-username"
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Buat username"
            className={inputClassName}
            autoComplete="username"
            autoCapitalize="none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-2 block text-[clamp(0.88rem,0.8rem+0.25vw,1rem)] font-medium text-antiquewhite/80"
          >
            Email
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="mb-2 block text-[clamp(0.88rem,0.8rem+0.25vw,1rem)] font-medium text-antiquewhite/80"
          >
            Password
          </label>
          <input
            id="register-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Buat password"
            className={inputClassName}
            autoComplete="new-password"
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-2 block text-[clamp(0.88rem,0.8rem+0.25vw,1rem)] font-medium text-antiquewhite/80"
          >
            Konfirmasi password
          </label>
          <input
            id="register-confirm-password"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Ulangi password"
            className={inputClassName}
            autoComplete="new-password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting || authLoading}
          className={`${primaryButtonClassName} mt-2`}
        >
          {submitting ? "Mendaftarkan..." : "Buat akun"}
        </button>
      </form>

      <p className="mt-7 text-center text-[clamp(0.9rem,0.82rem+0.28vw,1.05rem)] text-antiquewhite/60">
        Sudah punya akun?{" "}
        <Link
          to="/login"
          className="font-semibold text-[#d5ad68] underline decoration-[#d5ad68]/30 underline-offset-4 transition hover:text-[#edc77f] hover:decoration-[#edc77f]"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
