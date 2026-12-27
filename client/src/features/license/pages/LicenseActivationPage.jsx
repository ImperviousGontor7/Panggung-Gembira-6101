import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import licenseApi from "../../../api/license.api.js";
import { useAuth } from "../../../context/useAuth.js";

function readCodeFromHash(hash = "") {
  const rawHash = hash.startsWith("#") ? hash.slice(1) : hash;
  const params = new URLSearchParams(rawHash);
  return params.get("code")?.trim() ?? "";
}

function getReturnPath(state) {
  if (typeof state?.from === "string") return state.from;
  if (typeof state?.from?.pathname === "string") {
    return `${state.from.pathname}${state.from.search ?? ""}`;
  }
  return "/";
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kendala saat memproses lisensi. Silakan coba kembali."
  );
}

export default function LicenseActivationPage() {
  const { isAuthenticated, loading: authLoading, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const codeFromHash = useMemo(
    () => readCodeFromHash(location.hash),
    [location.hash],
  );

  const [code, setCode] = useState(
    () => codeFromHash || location.state?.licenseCode || "",
  );
  const [license, setLicense] = useState(null);
  const [checkingLicense, setCheckingLicense] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // QR links use a URL fragment (#code=...), so the activation code is
  // not included in the HTTP request sent to the web server.
  useEffect(() => {
    if (!codeFromHash) return;

    setCode(codeFromHash);

    // Preserve the current browser-history state while removing the code
    // from the address bar after it has been copied into React state.
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
  }, [codeFromHash]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return undefined;

    let cancelled = false;

    async function loadLicense() {
      setCheckingLicense(true);
      setCheckError("");

      try {
        const result = await licenseApi.getMyLicense();
        if (!cancelled) {
          setLicense(result?.license ?? null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setCheckError(getErrorMessage(requestError));
        }
      } finally {
        if (!cancelled) {
          setCheckingLicense(false);
        }
      }
    }

    void loadLicense();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  function handleCodeChange(event) {
    const nextCode = event.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 64);

    setCode(nextCode);
    setError("");
    setMessage("");
  }

  function handleLoginRedirect() {
    navigate("/login", {
      state: {
        from: {
          pathname: location.pathname,
          search: location.search,
        },
        intent: "license-activation",
        licenseCode: code.trim(),
      },
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const normalizedCode = code.trim().toUpperCase();

    if (!normalizedCode) {
      setError("Masukkan kode lisensi terlebih dahulu.");
      return;
    }

    if (!isAuthenticated) {
      handleLoginRedirect();
      return;
    }

    setSubmitting(true);

    try {
      const result = await licenseApi.activateLicense(normalizedCode);
      setLicense(result ?? null);

      // Refresh /auth/me after a successful license activation.
      // A refresh failure does not undo the committed activation.
      let userRefreshed = true;

      try {
        await refreshUser();
      } catch {
        userRefreshed = false;
      }

      setMessage(
        userRefreshed
          ? "Lisensi permanen berhasil diaktifkan pada akun ini."
          : "Lisensi berhasil diaktifkan. Muat ulang halaman untuk memperbarui status akun.",
      );

      setCode("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  const returnPath = getReturnPath(location.state);
  const alreadyLicensed = Boolean(license);

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#100904] px-4 py-10 text-[#f2e3d0] sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 -z-10 h-[min(70vw,34rem)] w-[min(70vw,34rem)] rounded-full bg-[#a66b28]/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-32 -z-10 h-[min(75vw,38rem)] w-[min(75vw,38rem)] rounded-full bg-[#6d3a16]/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#100904]/35 backdrop-blur-2xl"
      />

      <section className="w-full max-w-[420px] rounded-3xl border border-[#f2e3d0]/10 bg-[#19110b]/95 p-6 shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:p-8">
        <header className="mb-7 text-center">
          <p className="text-[clamp(0.65rem,0.58rem+0.25vw,0.78rem)] font-semibold uppercase tracking-[0.24em] text-[#c89b55]">
            Impervious Generation
          </p>
          <h1 className="mt-3 text-[clamp(1.55rem,1.25rem+1.15vw,2.15rem)] font-semibold leading-tight text-[#f2e3d0]">
            Aktivasi Lisensi
          </h1>
          <p className="mx-auto mt-2 max-w-[34ch] text-[clamp(0.82rem,0.76rem+0.2vw,0.95rem)] leading-relaxed text-[#f2e3d0]/60">
            Masukkan kode lisensi permanen untuk mengaktifkan akses pada akun Impervious kamu.
          </p>
        </header>

        {authLoading ? (
          <div className="rounded-2xl border border-[#f2e3d0]/10 bg-white/[0.03] px-4 py-5 text-center text-sm text-[#f2e3d0]/65">
            Memeriksa sesi akun…
          </div>
        ) : alreadyLicensed ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] p-4 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300" aria-hidden="true">
                ✓
              </div>
              <h2 className="text-base font-semibold text-emerald-200">
                Lisensi sudah aktif
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#f2e3d0]/65">
                Akun ini telah memiliki lisensi permanen. Tidak diperlukan aktivasi ulang.
              </p>
              {license?.activatedAt && (
                <p className="mt-3 text-xs text-[#f2e3d0]/45">
                  Diaktifkan: {new Date(license.activatedAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>
            <Link
              to={returnPath}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#c89b55] px-4 py-3 text-sm font-semibold text-[#160e07] transition hover:bg-[#d7ad70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7ad70]"
            >
              Kembali ke konten
            </Link>
          </div>
        ) : (
          <>
            {checkError && (
              <div role="alert" className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-4 py-3 text-sm leading-relaxed text-amber-100">
                Status lisensi belum dapat diperiksa: {checkError}
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-2 block font-semibold underline underline-offset-4"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {message && (
              <div role="status" className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-sm text-emerald-100">
                {message}
              </div>
            )}

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm leading-relaxed text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="license-code"
                  className="mb-2 block text-[clamp(0.82rem,0.76rem+0.2vw,0.95rem)] font-medium text-[#f2e3d0]/85"
                >
                  Kode lisensi
                </label>
                <input
                  id="license-code"
                  name="code"
                  type="text"
                  value={code}
                  onChange={handleCodeChange}
                  placeholder="IG7-XXXX-XXXX-…"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={64}
                  required
                  className="min-h-12 w-full rounded-xl border border-[#f2e3d0]/15 bg-black/20 px-4 py-3 font-mono text-[clamp(0.82rem,0.76rem+0.2vw,0.95rem)] tracking-[0.06em] text-[#f2e3d0] outline-none transition placeholder:text-[#f2e3d0]/25 focus:border-[#c89b55]/70 focus:ring-2 focus:ring-[#c89b55]/15"
                />
                <p className="mt-2 text-xs leading-relaxed text-[#f2e3d0]/40">
                  Kode dapat dimasukkan manual atau diisi melalui tautan QR.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || checkingLicense}
                className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#c89b55] px-4 py-3 text-sm font-semibold text-[#160e07] transition hover:bg-[#d7ad70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7ad70] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {submitting ? "Mengaktifkan…" : isAuthenticated ? "Aktifkan lisensi" : "Masuk untuk mengaktifkan"}
              </button>
            </form>

            {!isAuthenticated && (
              <p className="mt-5 text-center text-sm text-[#f2e3d0]/55">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={handleLoginRedirect}
                  className="font-semibold text-[#d7ad70] underline decoration-[#d7ad70]/40 underline-offset-4 hover:decoration-[#d7ad70]"
                >
                  Masuk
                </button>
              </p>
            )}
          </>
        )}

        <footer className="mt-7 border-t border-[#f2e3d0]/[0.08] pt-4 text-center">
          <Link
            to="/"
            className="text-xs text-[#f2e3d0]/45 transition hover:text-[#f2e3d0]/80"
          >
            Kembali ke beranda
          </Link>
        </footer>
      </section>
    </main>
  );
}
