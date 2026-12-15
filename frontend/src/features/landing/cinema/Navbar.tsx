import { useEffect, useRef } from "react";
import { Link } from "react-router";

import "./navbar.css";

const NAV_ITEMS = [
  ["#home", "Home"],
  ["#story", "How it works"],
  ["#discover", "Discover"],
  ["#features", "Features"],
] as const;

export default function Navbar({ suspended = false }: { suspended?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    const page = element?.closest<HTMLElement>(".cinema-landing");
    if (!element || !page || suspended) return;

    const links = Array.from(
      element.querySelectorAll<HTMLAnchorElement>(".cinema-nav-links a"),
    );
    const lens = element.querySelector<HTMLElement>(".cinema-nav-lens");
    let active: HTMLAnchorElement | null = links[0] ?? null;
    let frame = 0;

    const moveLens = (link: HTMLAnchorElement | null) => {
      if (!link || !lens) return;
      lens.style.setProperty("--lens-x", `${link.offsetLeft}px`);
      lens.style.setProperty("--lens-w", `${link.offsetWidth}px`);
    };

    const update = () => {
      frame = 0;
      const threshold = window.innerHeight * 0.46;
      for (const link of links) {
        const target = page.querySelector<HTMLElement>(link.hash);
        if (target && target.getBoundingClientRect().top < threshold) active = link;
      }
      for (const link of links) {
        if (link === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      if (!element.matches(":hover") && !element.contains(document.activeElement)) {
        moveLens(active);
      }
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onEnter = (event: Event) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
        ".cinema-nav-links a",
      );
      if (link) moveLens(link);
    };
    const onLeave = () => moveLens(active);

    element.addEventListener("pointerover", onEnter);
    element.addEventListener("focusin", onEnter);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("focusout", onLeave);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    const observer = new ResizeObserver(requestUpdate);
    observer.observe(element);
    requestUpdate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener("pointerover", onEnter);
      element.removeEventListener("focusin", onEnter);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("focusout", onLeave);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [suspended]);

  return (
    <header ref={root} className="cinema-nav">
      <a className="cinema-brand" href="#opening" aria-label="SHIORI home">
        <img src={`${import.meta.env.BASE_URL}landing/shiori-mark.svg`} alt="" />
        <span>SHIORI</span>
      </a>

      <nav
        className="cinema-nav-links"
        aria-label="Main navigation"
        inert={suspended}
      >
        <span className="cinema-nav-lens" aria-hidden="true" />
        {NAV_ITEMS.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>

      <div className="cinema-nav-actions" inert={suspended}>
        <Link className="cinema-nav-signin" to="/login">
          Sign in
        </Link>
        <Link className="cinema-nav-start" to="/register">
          GET STARTED <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
