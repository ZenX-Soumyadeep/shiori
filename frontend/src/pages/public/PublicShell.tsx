import { Outlet, useLocation } from "react-router";
import AuthDialog from "../../features/auth/AuthDialog";
import type { AuthFormMode } from "../../features/auth/auth.types";
import LandingPage from "./LandingPage";

const AUTH_ROUTES: Record<string, AuthFormMode> = {
  "/login": "signin",
  "/register": "signup",
  "/forgot-password": "forgot",
  "/reset-password": "reset",
  "/admin/login": "admin",
  "/admin/enroll": "admin",
  "/admin/recover": "admin",
};

/** Keep the landing mounted between public auth routes; isolate its graphics
 * from the application and onboarding route bundles. */
export default function PublicShell() {
  const location = useLocation();
  const path =
    location.pathname.length > 1
      ? location.pathname.replace(/\/+$/, "")
      : location.pathname;
  return (
    <>
      <LandingPage authOpen={Boolean(AUTH_ROUTES[path])} />
      <AuthDialog mode={AUTH_ROUTES[path] ?? null} />
      <Outlet />
    </>
  );
}
