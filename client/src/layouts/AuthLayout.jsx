import { Link, Outlet, useNavigate } from "react-router-dom";

export default function AuthLayout() {
  const navigate = useNavigate();

  function handleBackdropClick(event) {
    // Klik/tap di luar kartu autentikasi akan kembali ke beranda.
    if (!event.target.closest("[data-auth-card]")) {
      navigate("/", { replace: true });
    }
  }

  return (
    <div
      onClick={handleBackdropClick}
      className="relative isolate flex min-h-dvh items-center justify-center overflow-x-hidden bg-[#100904] px-4 py-10 text-antiquewhite"
    >
      {/* Ambient background: tetap berada di luar kartu dan tidak menerima klik. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-32 -top-40 h-[min(65vw,680px)] w-[min(65vw,680px)] rounded-full bg-[#c79535]/15 blur-[110px]" />
        <div className="absolute -bottom-48 -right-32 h-[min(70vw,760px)] w-[min(70vw,760px)] rounded-full bg-[#6f3515]/25 blur-[130px]" />
        <div className="absolute inset-0 bg-[#100904]/35 backdrop-blur-2xl" />
      </div>

      <main className="relative z-10 w-full max-w-105">
        <header className="mb-7 flex justify-center">
          <Link
            to="/"
            aria-label="Kembali ke beranda Impervious Generation"
            className="inline-flex items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#c79535] focus-visible:ring-offset-4 focus-visible:ring-offset-[#100904]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c79535]/25 bg-[#c79535]/10 text-[clamp(0.9rem,0.8rem+0.25vw,1.1rem)] font-semibold tracking-wide text-[#d5ad68]">
              IG
            </span>
            <span className="text-left">
              <span className="block text-[clamp(0.78rem,0.68rem+0.35vw,1rem)] font-semibold uppercase tracking-[0.2em] text-antiquewhite/85">
                Impervious Generation
              </span>
              <span className="mt-1 block text-[clamp(0.68rem,0.6rem+0.25vw,0.82rem)] uppercase tracking-[0.16em] text-antiquewhite/45">
                Panggung Gembira 6101
              </span>
            </span>
          </Link>
        </header>

        {/* Bentuk, radius, dan lebar kartu dipertahankan. */}
        <section
          data-auth-card
          className="rounded-3xl border border-antiquewhite/10 bg-[#19110b]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.34)] backdrop-blur-xl sm:p-8"
        >
          <Outlet />
        </section>

        <p className="mt-6 text-center text-[clamp(0.72rem,0.64rem+0.25vw,0.88rem)] tracking-wide text-antiquewhite/40">
          Impervious Generation · Gontor Campus 7
        </p>
      </main>
    </div>
  );
}
