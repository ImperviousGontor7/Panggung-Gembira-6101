import {
  Suspense,
  lazy,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import PageLoader from "../components/PageLoader";
import AdminRoute from "../routes/AdminRoute";

// =========================
// CONFIGURATION
// =========================

const PAGE_TRANSITION_DURATION = 2000;

// =========================
// ROUTE HELPERS
// =========================

function isAuthPath(pathname = "") {
  return pathname === "/login" || pathname === "/register";
}

// =========================
// LAYOUTS
// =========================

const MainLayout = lazy(() => import("../layouts/MainLayout"));
const AuthLayout = lazy(() => import("../layouts/AuthLayout"));
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));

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

const LicenseActivationPage = lazy(() =>
  import("../features/license/pages/LicenseActivationPage"),
);

const LicenseCodesPage = lazy(() =>
  import("../features/license/pages/LicenseCodesPage"),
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

// =========================
// ROUTER
// =========================

function AppRouter() {
  const location = useLocation();

  const previousLocationRef = useRef({
    key: location.key,
    pathname: location.pathname,
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loaderSuppressedLocationKey, setLoaderSuppressedLocationKey] =
    useState(null);

  const previousPathname = previousLocationRef.current.pathname;

  const shouldSuppressPageLoader =
    isAuthPath(location.pathname) ||
    isAuthPath(previousPathname) ||
    loaderSuppressedLocationKey === location.key;

  useLayoutEffect(() => {
    const previousLocation = previousLocationRef.current;

    if (previousLocation.key === location.key) {
      return undefined;
    }

    previousLocationRef.current = {
      key: location.key,
      pathname: location.pathname,
    };

    const transitionInvolvesAuth =
      isAuthPath(previousLocation.pathname) ||
      isAuthPath(location.pathname);

    if (transitionInvolvesAuth) {
      setIsTransitioning(false);
      setLoaderSuppressedLocationKey(location.key);
      return undefined;
    }

    setLoaderSuppressedLocationKey(null);
    setIsTransitioning(true);

    const timeoutId = window.setTimeout(() => {
      setIsTransitioning(false);
    }, PAGE_TRANSITION_DURATION);

    return () => window.clearTimeout(timeoutId);
  }, [location.key, location.pathname]);

  const showPageLoader = !shouldSuppressPageLoader;

  return (
    <>
      {showPageLoader && (
        <PageLoader visible={isTransitioning} />
      )}

      <Suspense
        fallback={
          showPageLoader ? <PageLoader visible /> : null
        }
      >
        <Routes location={location}>
          {/* PUBLIC WEBSITE */}
          <Route element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="memories" element={<MemoriesPage />} />
            <Route path="memories/:collection" element={<MemoriesPage />} />
            <Route
              path="performances/:slug"
              element={<PerformanceDetailPage />}
            />
            <Route path="search" element={<ExplorePage />} />
            <Route path="explore" element={<ExplorePage />} />
          </Route>

          {/* SYSTEM PAGES */}
          <Route
            path="license-required"
            element={<LicenseRequiredPage />}
          />
          <Route
            path="license/activate"
            element={<LicenseActivationPage />}
          />

          {/* ADMINISTRATION */}
          <Route path="admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="licenses" replace />}
              />
              <Route
                path="licenses"
                element={<LicenseCodesPage />}
              />
            </Route>
          </Route>

          {/* AUTHENTICATION */}
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          {/* FALLBACK */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;
