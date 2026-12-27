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

// ============================================================
// COMPONENTS
// ============================================================

import PageLoader from "../components/PageLoader";

// ============================================================
// ROUTE GUARDS
// ============================================================

import AdminRoute from "../routes/AdminRoute";
import ProtectedRoute from "../routes/ProtectedRoute";

// ============================================================
// CONFIGURATION
// ============================================================

const PAGE_TRANSITION_DURATION = 2000;

// ============================================================
// ROUTE HELPERS
// ============================================================

function isAuthPath(pathname = "") {
  return pathname === "/login" || pathname === "/register";
}

// ============================================================
// LAYOUTS
// ============================================================

const MainLayout = lazy(() =>
  import("../layouts/MainLayout"),
);

const AuthLayout = lazy(() =>
  import("../layouts/AuthLayout"),
);

const AdminLayout = lazy(() =>
  import("../layouts/AdminLayout"),
);

const AccountLayout = lazy(() =>
  import("../layouts/AccountLayout"),
);

// ============================================================
// PUBLIC PAGES
// ============================================================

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

// ============================================================
// ACCOUNT PAGES
// ============================================================

const AccountPage = lazy(() =>
  import("../features/account/pages/AccountPage"),
);

const SettingsPage = lazy(() =>
  import("../features/account/pages/SettingsPage"),
);

// ============================================================
// SYSTEM PAGES
// ============================================================

const NotFoundPage = lazy(() =>
  import("../ErrorPages/error/NotFoundPage"),
);

const LicenseRequiredPage = lazy(() =>
  import("../ErrorPages/access/LicenseRequiredPage"),
);

const LicenseActivationPage = lazy(() =>
  import("../features/license/pages/LicenseActivationPage"),
);

// ============================================================
// ADMIN PAGES
// ============================================================

const LicenseCodesPage = lazy(() =>
  import("../features/license/pages/LicenseCodesPage"),
);

const AdminDashboardPage = lazy(() =>
  import("../features/admin/pages/AdminDashboardPage"),
);

const UserManagementPage = lazy(() =>
  import("../features/admin/pages/UserManagementPage"),
);

// ============================================================
// AUTHENTICATION PAGES
// ============================================================

const LoginPage = lazy(() =>
  import("../features/auth/pages/LoginPage"),
);

const RegisterPage = lazy(() =>
  import("../features/auth/pages/RegisterPage"),
);

// ============================================================
// APPLICATION ROUTER
// ============================================================

function AppRouter() {
  const location = useLocation();

  // ----------------------------------------------------------
  // PAGE TRANSITION STATE
  // ----------------------------------------------------------

  const previousLocationRef = useRef({
    key: location.key,
    pathname: location.pathname,
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  const [
    loaderSuppressedLocationKey,
    setLoaderSuppressedLocationKey,
  ] = useState(null);

  const previousPathname =
    previousLocationRef.current.pathname;

  const shouldSuppressPageLoader =
    isAuthPath(location.pathname) ||
    isAuthPath(previousPathname) ||
    loaderSuppressedLocationKey === location.key;

  // ----------------------------------------------------------
  // PAGE TRANSITION EFFECT
  // ----------------------------------------------------------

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

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [location.key, location.pathname]);

  const showPageLoader = !shouldSuppressPageLoader;

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <>
      {/* PAGE TRANSITION LOADER */}

      {showPageLoader && (
        <PageLoader visible={isTransitioning} />
      )}

      <Suspense
        fallback={
          showPageLoader ? <PageLoader visible /> : null
        }
      >
        <Routes location={location}>

          {/* ================================================
              PUBLIC WEBSITE
          ================================================ */}

          <Route element={<MainLayout />}>
            <Route
              index
              element={<HomePage />}
            />

            <Route
              path="about"
              element={<AboutPage />}
            />

            <Route
              path="memories"
              element={<MemoriesPage />}
            />

            <Route
              path="memories/:collection"
              element={<MemoriesPage />}
            />

            <Route
              path="performances/:slug"
              element={<PerformanceDetailPage />}
            />

            <Route
              path="search"
              element={<ExplorePage />}
            />

            <Route
              path="explore"
              element={<ExplorePage />}
            />
          </Route>

          {/* ================================================
              ACCOUNT PAGES
              LOGIN REQUIRED
          ================================================ */}

          <Route
            element={
              <ProtectedRoute>
                <AccountLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="profile"
              element={<AccountPage />}
            />

            <Route
              path="settings"
              element={<SettingsPage />}
            />
          </Route>

          {/* ================================================
              SYSTEM PAGES
          ================================================ */}

          <Route
            path="license-required"
            element={<LicenseRequiredPage />}
          />

          <Route
            path="license/activate"
            element={<LicenseActivationPage />}
          />

          {/* ================================================
              ADMINISTRATION
              ADMIN AND TEAM ONLY
          ================================================ */}

          <Route
            path="admin"
            element={<AdminRoute />}
          >
            <Route element={<AdminLayout />}>
              <Route
                index
                element={<AdminDashboardPage />}
              />

              <Route
                path="licenses"
                element={<LicenseCodesPage />}
              />

              <Route
                path="users"
                element={<UserManagementPage />}
              />
            </Route>
          </Route>

          {/* ================================================
              AUTHENTICATION
          ================================================ */}

          <Route element={<AuthLayout />}>
            <Route
              path="login"
              element={<LoginPage />}
            />

            <Route
              path="register"
              element={<RegisterPage />}
            />
          </Route>

          {/* ================================================
              FALLBACK
          ================================================ */}

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;