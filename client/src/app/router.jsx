import {
  Suspense,
  lazy,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import PageLoader from "../components/PageLoader";

// =========================
// LAYOUTS
// =========================

const MainLayout = lazy(() => import("../layouts/MainLayout"));
const AuthLayout = lazy(() => import("../layouts/AuthLayout"));

// =========================
// PUBLIC PAGES
// =========================

const HomePage = lazy(() =>
  import("../features/news/pages/HomePage"),
);

const AboutPage = lazy(() =>
  import("../features/profile/pages/AboutPage"),
);

const MemoriesPage = lazy(() =>
  import("../features/profile/pages/MemoriesPage"),
);

const PerformanceDetailPage = lazy(() =>
  import("../features/performances/pages/PerformanceDetailPage"),
);

const ExplorePage = lazy(() =>
  import("../features/performances/pages/ExplorePage"),
);

const NotFoundPage = lazy(() =>
  import("../ErrorPages/error/NotFoundPage"),
);

const LicenseRequiredPage = lazy(() =>
  import("../ErrorPages/access/LicenseRequiredPage"),
);

// =========================
// AUTH PAGES
// =========================

const LoginPage = lazy(() =>
  import("../features/auth/pages/LoginPage"),
);

const RegisterPage = lazy(() =>
  import("../features/auth/pages/RegisterPage"),
);

function isAuthPath(pathname = "") {
  return pathname === "/login" || pathname === "/register";
}

// =========================
// ROUTER
// =========================

function AppRouter() {
  const location = useLocation();
  const previousPathname = useRef(location.pathname);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Auth routes intentionally bypass the global page-transition loader.
  useLayoutEffect(() => {
    const previousPath = previousPathname.current;
    previousPathname.current = location.pathname;

    if (isAuthPath(previousPath) || isAuthPath(location.pathname)) {
      setIsTransitioning(false);
      return undefined;
    }

    setIsTransitioning(true);

    const timeoutId = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 2000);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  const showRouteFallback =
    !isAuthPath(location.pathname) && !isTransitioning;

  return (
    <>
      {!isAuthPath(location.pathname) && (
        <PageLoader visible={isTransitioning} />
      )}

      <Suspense
        fallback={showRouteFallback ? <PageLoader visible /> : null}
      >
        <Routes location={location}>
          {/* =========================
              PUBLIC WEBSITE
          ========================== */}
          <Route element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="memories" element={<MemoriesPage />} />
            <Route path="memories/:collection" element={<MemoriesPage />} />
            <Route path="performances/:slug" element={<PerformanceDetailPage />} />
            <Route path="search" element={<ExplorePage />} />
            <Route path="explore" element={<ExplorePage />} />
          </Route>

          {/* =========================
              SYSTEM PAGES
          ========================== */}
          <Route path="license-required" element={<LicenseRequiredPage />} />

          {/* =========================
              AUTHENTICATION
          ========================== */}
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          {/* =========================
              FALLBACK
          ========================== */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;
