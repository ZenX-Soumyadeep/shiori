import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { animate, stagger } from "animejs";
import { Link } from "react-router";
import { appPath } from "../../components/navigation/navigation.config";
import { useMotion } from "../motion/MotionProvider";
import { motionTokens } from "../motion/motionTokens";
import { useAnimeInteraction } from "../motion/useAnimeInteraction";

const actions = [
  { label: "Create a room", destination: "arena", symbol: "＋" },
  { label: "Join a room", destination: "arena", symbol: "↗" },
  { label: "Invite friends", destination: "social", symbol: "＋" },
] as const;

export function TextRoll({ label, center = false, active = false }: { label: string; center?: boolean; active?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const characters = Array.from(label);
  const render = () =>
    characters.map((character, index) => {
      const distance = center
        ? Math.abs(index - (characters.length - 1) / 2)
        : index;
      const delay = `${(distance * 35).toFixed(1)}ms`;
      return (
        <span key={`${index}-${character}`} style={{ "--roll-delay": delay } as CSSProperties}>
          {character === " " ? "\u00a0" : character}
        </span>
      );
    });
  useAnimeInteraction(root, active, (element, isActive) => {
    const delay = stagger(motionTokens.textRoll.stagger, { from: center ? "center" : "first" });
    const top = animate(element.querySelectorAll(".home-roll-top > span"), {
      translateY: isActive ? "-100%" : "0%",
      duration: motionTokens.textRoll.duration,
      delay,
      ease: "inOut(2)",
    });
    const bottom = animate(element.querySelectorAll(".home-roll-bottom > span"), {
      translateY: isActive ? "0%" : "100%",
      duration: motionTokens.textRoll.duration,
      delay,
      ease: "inOut(2)",
    });
    return {
      cancel() {
        top.cancel();
        bottom.cancel();
      },
    };
  }, [center, label]);
  return (
    <span className="home-roll" aria-hidden="true" ref={root}>
      <span className="home-roll-top">{render()}</span>
      <span className="home-roll-bottom">{render()}</span>
    </span>
  );
}

export default function HomeQuickActions({
  preview,
  onAskAi,
  onStartMovieNight,
}: {
  preview: boolean;
  onAskAi: () => void;
  onStartMovieNight: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [triggerHovered, setTriggerHovered] = useState(false);
  const [activeLabel, setActiveLabel] = useState("");
  const { reducedMotion } = useMotion();
  const button = useRef<HTMLButtonElement>(null);
  const plus = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const restoringFocus = useRef(false);

  const clearClose = useCallback(() => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const close = useCallback(
    (restoreFocus = false) => {
      clearClose();
      setOpen(false);
      setPinned(false);
      if (restoreFocus)
        requestAnimationFrame(() => {
          restoringFocus.current = true;
          button.current?.focus();
          restoringFocus.current = false;
        });
    },
    [clearClose],
  );
  const show = useCallback(() => {
    clearClose();
    setOpen(true);
  }, [clearClose]);
  const scheduleClose = useCallback(() => {
    clearClose();
    if (!pinned)
      closeTimer.current = window.setTimeout(() => close(), 220);
  }, [clearClose, close, pinned]);

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") show();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key !== "Tab" || !pinned) return;
    const items = menu.current?.querySelectorAll<HTMLElement>(
      "a[role='menuitem'],button[role='menuitem']",
    );
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      button.current?.focus();
    } else if (!event.shiftKey && document.activeElement === button.current) {
      event.preventDefault();
      first?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      button.current?.focus();
    }
  };

  useEffect(() => () => clearClose(), [clearClose]);
  useEffect(() => {
    if (!open || reducedMotion) return;
    const rows = menu.current?.querySelectorAll<HTMLElement>(
      ".home-quick-menu > a, .home-quick-menu > button",
    );
    if (!rows?.length) return;
    const entrance = animate(rows, {
      opacity: [0, 1],
      y: ["9px", "0px"],
      duration: 390,
      delay: stagger(42),
      ease: "outCubic",
    });
    return () => {
      entrance.cancel();
    };
  }, [open, reducedMotion]);
  useAnimeInteraction(plus, open, (element, isOpen) => animate(element, {
      rotate: isOpen ? 45 : 0,
      duration: 320,
      ease: "out(3)",
    }));
  useEffect(() => {
    const content = document.querySelector<HTMLElement>(".home-content");
    if (content) content.inert = pinned;
    return () => {
      if (content) content.inert = false;
    };
  }, [pinned]);

  return (
    <>
      {pinned && (
        <button
          type="button"
          className="home-quick-backdrop"
          aria-label="Close quick actions"
          onClick={() => close(true)}
        />
      )}
      <div
        className={`home-quick-actions${open ? " is-open" : ""}${pinned ? " is-pinned" : ""}${triggerHovered ? " is-trigger-hovered" : ""}`}
        onPointerEnter={onPointerEnter}
        onPointerLeave={scheduleClose}
        onFocus={() => {
          if (!restoringFocus.current) show();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            scheduleClose();
        }}
        onKeyDown={onKeyDown}
      >
          <div
            id="home-quick-actions"
            className="home-quick-menu"
            role="menu"
            aria-label="Quick actions"
            ref={menu}
            hidden={!open}
          >
          <h2>Quick actions</h2>
          {actions.map((action, index) => {
            const commonProps = {
              role: "menuitem" as const,
              "aria-label": action.label,
              style: { "--menu-index": index } as CSSProperties,
              onFocus: () => setActiveLabel(action.label),
              onBlur: () => setActiveLabel(""),
              onClick: () => close(),
              onPointerEnter: () => {
                clearClose();
                setActiveLabel(action.label);
              },
              onPointerLeave: () => setActiveLabel(""),
            };
            const content = <>
              <span className="home-quick-symbol" aria-hidden="true">{action.symbol}</span>
              <TextRoll label={action.label} center={false} active={triggerHovered || activeLabel === action.label} />
              <span aria-hidden="true">↗</span>
            </>;
            return <Link key={action.label} {...commonProps} to={appPath(preview, action.destination)}>{content}</Link>;
          })}
          <button
            type="button"
            role="menuitem"
            aria-label="Start a movie night"
            style={{ "--menu-index": actions.length } as CSSProperties}
            onFocus={() => setActiveLabel("Start a movie night")}
            onBlur={() => setActiveLabel("")}
            onPointerEnter={() => setActiveLabel("Start a movie night")}
            onPointerLeave={() => setActiveLabel("")}
            onClick={() => {
              close();
              onStartMovieNight();
            }}
          >
            <span className="home-quick-symbol" aria-hidden="true">▦</span>
            <TextRoll label="Start a movie night" center={false} active={triggerHovered || activeLabel === "Start a movie night"} />
            <span aria-hidden="true">↗</span>
          </button>
          <button
            type="button"
            role="menuitem"
            aria-label="Ask AI Concierge"
            style={{ "--menu-index": actions.length + 1 } as CSSProperties}
            onFocus={() => setActiveLabel("AI Concierge")}
            onBlur={() => setActiveLabel("")}
            onPointerEnter={() => setActiveLabel("AI Concierge")}
            onPointerLeave={() => setActiveLabel("")}
            onClick={() => {
              close();
              onAskAi();
            }}
          >
            <span className="home-quick-symbol" aria-hidden="true">✦</span>
            <TextRoll label="AI Concierge" center={true} active={triggerHovered || activeLabel === "AI Concierge"} />
            <span aria-hidden="true">↗</span>
          </button>
          </div>
      <button
        ref={button}
        className="home-quick-trigger"
        type="button"
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        aria-controls="home-quick-actions"
        aria-expanded={open}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") {
            setTriggerHovered(true);
            show();
          }
        }}
        onPointerLeave={() => setTriggerHovered(false)}
        onFocus={() => {
          if (!restoringFocus.current) setTriggerHovered(true);
        }}
        onBlur={() => setTriggerHovered(false)}
        onClick={() => {
          if (pinned) close();
          else {
            setPinned(true);
            show();
            requestAnimationFrame(() =>
              menu.current?.querySelector<HTMLElement>("a[role='menuitem'],button[role='menuitem']")?.focus(),
            );
          }
        }}
      >
        <span aria-hidden="true" ref={plus}>+</span>
      </button>
      </div>
    </>
  );
}
