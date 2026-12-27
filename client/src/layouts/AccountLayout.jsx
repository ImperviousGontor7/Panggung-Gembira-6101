import { Outlet } from "react-router-dom";

export default function AccountLayout() {
  return (
    <section className="relative min-h-[70vh] overflow-hidden bg-[#170e07] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-8">
      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(227,164,25,0.09),transparent_48%)]" />

      <div className="relative mx-auto max-w-6xl">
        {/* ACCOUNT HEADER */}
        <header className="mb-8 border-b border-white/10 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-marigold">
            IMPERVIOUS / ACCOUNT
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Account Center
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-7 text-white/50">
            Manage your personal information and account preferences.
          </p>
        </header>

        {/* CHILD PAGES */}
        <Outlet />
      </div>
    </section>
  );
}