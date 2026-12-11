import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

import "../../styles/intro-loader.css";

const SESSION_KEY = "shiori:intro-played";
const INTRO_DURATION = 2800;

function shouldPlayIntro(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }

  try {
    return sessionStorage.getItem(SESSION_KEY) !== "true";
  } catch {
    return false;
  }
}

export default function IntroLoader({ preview = false, original = false }: {
  preview?: boolean;
  original?: boolean;
}) {
  const isPreview = import.meta.env.DEV && preview;
  const [visible, setVisible] = useState(() => isPreview || shouldPlayIntro());

  useEffect(() => {
    if (!visible) return;

    function finishIntro() {
      try {
        if (!isPreview) sessionStorage.setItem(SESSION_KEY, "true");
      } catch {
        // Storage may be unavailable.
      }

      setVisible(false);
    }

    const timer = window.setTimeout(finishIntro, INTRO_DURATION);

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    function handleMotionChange(event: MediaQueryListEvent) {
      if (event.matches) finishIntro();
    }

    motionPreference.addEventListener("change", handleMotionChange);

    window.addEventListener("focusin", finishIntro);

    return () => {
      window.clearTimeout(timer);

      motionPreference.removeEventListener("change", handleMotionChange);

      window.removeEventListener("focusin", finishIntro);
    };
  }, [visible, isPreview]);

  if (!visible) return null;

  return (
    <div className="intro-loader" data-original={import.meta.env.DEV && original} aria-hidden="true">
      <div className="intro-grid">
        {Array.from({ length: 40 }, (_, index) => (
          <span
            key={index}
            className="intro-panel"
            style={
              {
                "--desktop-delay": (index % 8) + Math.floor(index / 8),

                "--mobile-delay": (index % 4) + Math.floor(index / 4),
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="intro-face">
        <div className="intro-identity">
          <span className="intro-symbol">栞</span>
          <span className="intro-brand">SHIORI</span>
        </div>

        <div className="intro-status">
          <span>THE CINEMA EXPERIENCE</span>

          <div className="intro-track">
            <div className="intro-progress" />
          </div>

          <span className="intro-counter" />
        </div>
      </div>
    </div>
  );
}
