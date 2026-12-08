import type { FocusEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

import PaneButton from "../../components/ui/PaneButton";
import "../../styles/landing-navbar.css";

const NAVIGATION = [
  { id: "home", label: "Home" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How It Works" },
] as const;

export default function LandingNavbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    if (restoreFocus) {
      toggleRef.current?.focus({ preventScroll: true });
    }

    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    function handleDesktopChange() {
      if (!desktop.matches) return;

      const activeElement = document.activeElement;

      if (
        activeElement === toggleRef.current ||
        menuRef.current?.contains(activeElement)
      ) {
        brandRef.current?.focus({ preventScroll: true });
      }

      setMenuOpen(false);
    }

    handleDesktopChange();
    desktop.addEventListener("change", handleDesktopChange);

    return () => {
      desktop.removeEventListener("change", handleDesktopChange);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }

      event.preventDefault();
      closeMenu(true);
    }

    function handleOutsidePointer(event: PointerEvent) {
      if (
        !(event.target instanceof Node) ||
        headerRef.current?.contains(event.target)
      ) {
        return;
      }

      const focusIsInsideMenu =
        menuRef.current?.contains(document.activeElement) ?? false;

      closeMenu(focusIsInsideMenu);
    }

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutsidePointer);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutsidePointer);
    };
  }, [menuOpen, closeMenu]);

  function handleHeaderBlur(event: FocusEvent<HTMLElement>) {
    const nextFocus = event.relatedTarget;

    if (
      !(nextFocus instanceof Node) ||
      !event.currentTarget.contains(nextFocus)
    ) {
      closeMenu();
    }
  }

  function handleNavigation(id: string) {
    closeMenu();
    document.getElementById(id)?.focus({ preventScroll: true });
  }

  function handleMenuToggle() {
    if (menuOpen) {
      closeMenu(true);
    } else {
      setMenuOpen(true);
    }
  }

  const navigationLinks = NAVIGATION.map((item) => (
    <a
      key={item.id}
      href={`#${item.id}`}
      onClick={() => handleNavigation(item.id)}
    >
      {item.label}
    </a>
  ));

  return (
    <header ref={headerRef} className="public-navbar" onBlur={handleHeaderBlur}>
      <div className="public-navbar-inner">
        <a
          ref={brandRef}
          href="#home"
          className="public-navbar-brand"
          aria-label="SHIORI home"
          onClick={() => handleNavigation("home")}
        >
          SHIORI <span aria-hidden="true">栞</span>
        </a>

        <nav className="public-navbar-desktop" aria-label="Primary navigation">
          {navigationLinks}
        </nav>

        <div className="public-navbar-actions">
          <div className="public-navbar-signin">
            <Link
              to="/login"
              state={{ authModal: true }}
              className="public-navbar-auth-link"
            >
              Sign In
            </Link>
          </div>

          <PaneButton
            onClick={() => {
              closeMenu();
              navigate("/register", {
                state: { authModal: true },
              });
            }}
          >
            Get Started
          </PaneButton>

          <button
            ref={toggleRef}
            type="button"
            className={`public-navbar-toggle ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-navigation"
            onClick={handleMenuToggle}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={menuRef}
        id="public-mobile-navigation"
        className="public-navbar-mobile"
        hidden={!menuOpen}
      >
        <nav aria-label="Primary navigation">
          {navigationLinks}

          <Link
            to="/login"
            state={{ authModal: true }}
            className="public-navbar-auth-link"
            onClick={() => closeMenu()}
          >
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
