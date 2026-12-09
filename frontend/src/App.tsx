import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router";

import AuthDialog from "./features/auth/AuthDialog";
import type { AuthFormMode } from "./features/auth/auth.types";
import LandingPage from "./pages/public/LandingPage";

const OnboardingPage = lazy(() => import("./pages/onboarding/OnboardingPage"));
const AppShell = lazy(() => import("./layouts/AppShell"));
const HomePage = lazy(() => import("./pages/app/HomePage"));
const ModuleBoundary = lazy(() => import("./pages/app/ModuleBoundary"));
const OpticalPlayground = import.meta.env.DEV
  ? lazy(() => import("./pages/app/OpticalPlayground"))
  : null;

const AUTH_ROUTES: Record<string, AuthFormMode> = {
  "/login": "signin",
  "/register": "signup",
  "/forgot-password": "forgot",
  "/reset-password": "reset",
  "/admin/login": "admin",
};

function PublicShell() {
  const location = useLocation();

  const pathname =
    location.pathname.length > 1
      ? location.pathname.replace(/\/+$/, "")
      : location.pathname;

  const mode = AUTH_ROUTES[pathname] ?? null;

  return (
    <>
      <LandingPage />
      <AuthDialog mode={mode} />
      <Outlet />
    </>
  );
}

function NotFound() {
  return (
    <main
      style={{
        minHeight: "100svh",
        display: "grid",
        placeContent: "center",
        padding: 24,
      }}
    >
      <h1>That page isn’t here.</h1>
      <a href="/">Return to SHIORI</a>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p role="status">Preparing SHIORI…</p>}>
        <Routes>
          <Route path="onboarding" element={<OnboardingPage />} />
          {import.meta.env.DEV && (
            <Route path="dev/onboarding" element={<OnboardingPage preview />} />
          )}
          <Route path="app" element={<AppShell />}>
            <Route path="home" element={<HomePage />} />
            <Route path=":module" element={<ModuleBoundary />} />
          </Route>
          {import.meta.env.DEV && (
            <Route path="dev/app" element={<AppShell preview />}>
              <Route path="home" element={<HomePage />} />
              <Route path=":module" element={<ModuleBoundary />} />
            </Route>
          )}
          {import.meta.env.DEV && OpticalPlayground && (
            <Route path="dev/optics" element={<OpticalPlayground />} />
          )}
          <Route element={<PublicShell />}>
            <Route index element={null} />
            <Route path="login" element={null} />
            <Route path="register" element={null} />
            <Route path="forgot-password" element={null} />
            <Route path="reset-password" element={null} />
            <Route path="admin/login" element={null} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
