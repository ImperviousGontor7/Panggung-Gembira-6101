import { Link, Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-x-hidden bg-[#100904] px-4 py-10 text-[#f2e3d0]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(227,164,25,0.07),transparent_72%)]"
      />

      <main className="relative z-10 w-full max-w-[420px]">
        <header className="mb-7 flex justify-center">
          <Link
            to="/"
            aria-label="Kembali ke beranda Impervious Generation"
            className="inline-flex items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#c79535] focus-visible:ring-offset-4 focus-visible:ring-offset-[#100904]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c79535]/25 bg-[#c79535]/10 text-sm font-semibold tracking-wide text-[#d5ad68]">
              IG
            </span>
            <span className="text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f2e3d0]/85">
                Impervious Generation
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.16em] text-[#f2e3d0]/40">
                Panggung Gembira 6101
              </span>
            </span>
          </Link>
        </header>

        <section className="rounded-[24px] border border-[#f2e3d0]/10 bg-[#19110b]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.34)] sm:p-8">
          <Outlet />
        </section>

        <p className="mt-6 text-center text-[11px] tracking-wide text-[#f2e3d0]/35">
          Impervious Generation · Gontor Campus 7
        </p>
      </main>
    </div>
  );
}
