import type { KeyboardEvent } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { AdminAuthForm, AuthForm } from "./AuthForm";
import type { TransitionPhase } from "./AuthGlass";
import { AuthGlass } from "./AuthGlass";
import { QrSignIn, QrSignInPreview } from "./QrSignIn";
import { useReducedMotion } from "./auth.hooks";
import { resumeMemberSession } from "./auth.service";
import type { AuthDraft, AuthFormMode, AuthView } from "./auth.types";

import "../../styles/auth.css";

const COPY: Record<AuthView, { title: string; subtitle: string }> = {
  signin: {
    title: "Welcome back.",
    subtitle: "Your next great movie night starts here.",
  },
  signup: {
    title: "Make room for your taste.",
    subtitle: "Create your SHIORI account.",
  },
  forgot: {
    title: "Find your way back.",
    subtitle: "We’ll help you request a password reset.",
  },
  reset: {
    title: "A fresh start.",
    subtitle: "Choose a new password for your account.",
  },
  qr: {
    title: "Your phone. Your approval.",
    subtitle: "Continue on this browser with a secure sign-in request.",
  },
  admin: {
    title: "Administrator access.",
    subtitle: "Authorized SHIORI administrators only.",
  },
};

function modalOrigin(state: unknown): boolean {
  return (
    typeof state === "object" &&
    state !== null &&
    "authModal" in state &&
    state.authModal === true
  );
}

export default function AuthDialog({ mode }: { mode: AuthFormMode | null }) {
  const location = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const titleId = useId();
  const descriptionId = useId();

  const [qrOpen, setQrOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [view, setView] = useState<AuthView>(mode ?? "signin");
  const displayed = useRef<AuthView>(mode ?? "signin");
  const [phase, setPhase] = useState<TransitionPhase>("idle");

  const [draft, setDraft] = useState<AuthDraft>({
    fullName: "",
    email: "",
    identifier: "",
    phone: "",
    country: "IN",
  });

  const requested: AuthView =
    mode === "signin" && qrOpen ? "qr" : (mode ?? "signin");

  const open = mode !== null;
  const active = open && phase === "idle" && requested === view;
  const isAdmin = view === "admin";
  const copy = COPY[view];

  useEffect(() => {
    setQrOpen(false);
    setPreview(false);
  }, [mode]);

  useLayoutEffect(() => {
    const element = dialog.current;

    if (!mode || !element) {
      setPhase("idle");
      return;
    }

    const realmChange = requested === "admin" || displayed.current === "admin";

    if (
      !element.open ||
      reduced ||
      realmChange ||
      requested === displayed.current
    ) {
      displayed.current = requested;
      setView(requested);
      setPhase("idle");
      return;
    }

    setPhase("exit");
    closeButton.current?.focus({ preventScroll: true });

    const swap = window.setTimeout(() => {
      displayed.current = requested;
      setView(requested);
      setPhase("enter");
    }, 490);

    const finish = window.setTimeout(() => {
      setPhase("idle");

      if (dialog.current?.open) {
        heading.current?.focus({ preventScroll: true });
      }
    }, 1020);

    return () => {
      window.clearTimeout(swap);
      window.clearTimeout(finish);
    };
  }, [mode, requested, reduced]);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;

    const originalFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    const previousGutter = document.documentElement.style.scrollbarGutter;

    document.documentElement.style.scrollbarGutter = "stable";
    document.body.style.overflow = "hidden";

    if (!element.open) element.showModal();
    heading.current?.focus({ preventScroll: true });

    return () => {
      if (element.open) element.close();

      document.body.style.overflow = previousOverflow;
      document.documentElement.style.scrollbarGutter = previousGutter;

      requestAnimationFrame(() => {
        if (
          originalFocus?.isConnected &&
          originalFocus.getClientRects().length > 0 &&
          !originalFocus.closest("[inert]")
        ) {
          originalFocus.focus({ preventScroll: true });
          return;
        }

        document
          .querySelector<HTMLElement>(".public-navbar-brand")
          ?.focus({ preventScroll: true });
      });
    };
  }, [open]);

  useEffect(() => {
    if (mode !== "signin") return;

    const controller = new AbortController();

    void resumeMemberSession(controller.signal).catch(() => {
      // Submission displays actionable errors.
      // An unavailable initial session check must not invent a session.
    });

    return () => controller.abort();
  }, [mode]);

  useEffect(() => {
    if (!mode) return;

    const previous = document.title;
    document.title = `${COPY[mode].title} | SHIORI`;

    return () => {
      document.title = previous;
    };
  }, [mode]);

  function dismiss() {
    if (modalOrigin(location.state)) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }

  function switchRoute(path: string) {
    setQrOpen(false);
    setPreview(false);

    navigate(path, {
      replace: true,
      state: { authModal: modalOrigin(location.state) },
    });
  }

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;

    const elements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled), " +
          "select:not(:disabled), textarea:not(:disabled), " +
          'a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (element) =>
        element.getClientRects().length > 0 && !element.closest("[inert]"),
    );

    const first = elements[0];
    const last = elements[elements.length - 1];

    if (!first || !last) {
      event.preventDefault();
      closeButton.current?.focus();
      return;
    }

    const current = document.activeElement;
    const included = elements.some((element) => element === current);

    if (event.shiftKey && (current === first || !included)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (current === last || !included)) {
      event.preventDefault();
      first.focus();
    }
  }

  function patchDraft(patch: Partial<AuthDraft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
  }

  const sharedFormProps = {
    active,
    draft,
    onDraftChange: patchDraft,
    onForgot: () => switchRoute("/forgot-password"),
    onQr: () => setQrOpen(true),
  };

  return (
    <dialog
      ref={dialog}
      className="prism-dialog"
      data-view={view}
      data-admin={isAdmin}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={trapTab}
    >
      <button
        ref={closeButton}
        type="button"
        className="prism-close"
        aria-label="Close authentication"
        onClick={dismiss}
      >
        <span aria-hidden="true">×</span>
      </button>

      <AuthGlass view={view} phase={phase}>
        <header className="prism-head">
          <p className="prism-emblem">
            <span aria-hidden="true">栞</span>
            SHIORI <span className="prism-edition">PRISM</span>
          </p>

          <h1 ref={heading} id={titleId} tabIndex={-1}>
            {copy.title}
          </h1>

          <p id={descriptionId}>{copy.subtitle}</p>
        </header>

        {view === "qr" ? (
          <>
            {import.meta.env.DEV && preview ? (
              <QrSignInPreview
                active={active}
                onUsePassword={() => setQrOpen(false)}
              />
            ) : (
              <QrSignIn
                active={active}
                onUsePassword={() => setQrOpen(false)}
              />
            )}

            {import.meta.env.DEV && (
              <button
                type="button"
                className="prism-text-button prism-preview-toggle"
                aria-pressed={preview}
                onClick={() => setPreview((value) => !value)}
              >
                {preview
                  ? "Return to connected QR sign-in"
                  : "Preview QR states without authentication"}
              </button>
            )}
          </>
        ) : view === "admin" ? (
          <AdminAuthForm
            key={`admin:${location.search}`}
            {...sharedFormProps}
          />
        ) : (
          <AuthForm
            key={`${view}:${location.search}`}
            mode={view}
            {...sharedFormProps}
          />
        )}

        {!isAdmin && (
          <nav className="prism-mode-navigation" aria-label="Authentication">
            {view === "signin" || view === "qr" ? (
              <>
                <span>New to SHIORI?</span>
                <Link
                  to="/register"
                  replace
                  state={{ authModal: modalOrigin(location.state) }}
                  onClick={() => setQrOpen(false)}
                >
                  Create an account
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                replace
                state={{ authModal: modalOrigin(location.state) }}
                onClick={() => setQrOpen(false)}
              >
                ← Back to sign in
              </Link>
            )}
          </nav>
        )}
      </AuthGlass>
    </dialog>
  );
}
