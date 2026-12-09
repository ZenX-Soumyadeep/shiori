import type { CSSProperties, ReactNode, RefObject } from "react";
import { ACTS, ACT_FOR_STAGE } from "./onboarding.model";
import type { OnboardingStage } from "./onboarding.types";

export function OnboardingLayout({
  children,
  stage,
  preview,
  accent,
  artwork,
  rootRef,
  busy,
  phase,
  onBack,
  onContinue,
  onSkip,
  onAct,
  status,
}: {
  children: ReactNode;
  stage: OnboardingStage;
  preview: boolean;
  accent: string;
  artwork: string | null;
  rootRef: RefObject<HTMLDivElement | null>;
  busy: boolean;
  phase: "idle" | "exit" | "enter";
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
  onAct: (act: number) => void;
  status: string;
}) {
  const act = ACT_FOR_STAGE[stage];
  return (
    <div
      className="cinema-dna"
      ref={rootRef}
      style={{ "--dna-accent": accent } as CSSProperties}
      data-motion={phase}
    >
      <div className="dna-atmosphere" aria-hidden="true">
        {artwork && <img src={artwork} alt="" decoding="async" />}
        <div className="dna-atmosphere-wash" />
        <div className="dna-atmosphere-grain" />
      </div>
      <a className="dna-skip-link" href="#dna-content">
        Skip to current scene
      </a>
      <header className="dna-header">
        <a className="dna-brand" href="/" aria-label="SHIORI home">
          SHIORI <span>栞</span>
        </a>
        <span className="dna-header-edition">
          CINEMA DNA <span aria-hidden="true">/</span> YOUR OPENING CREDITS
        </span>
        <span className="dna-edition-badge">
          {preview
            ? "Development preview · no account"
            : "Your cinema, taking shape"}
        </span>
      </header>
      <div className="dna-shell">
        <aside className="dna-sidebar" aria-label="Cinema DNA progress">
          <p className="dna-eyebrow">Your opening credits</p>
          <ol>
            {ACTS.map((label, index) => (
              <li
                key={label}
                data-current={index === act}
                data-passed={index < act}
              >
                <button
                  type="button"
                  disabled={busy || phase !== "idle"}
                  aria-current={index === act ? "step" : undefined}
                  onClick={() => onAct(index)}
                >
                  <span className="dna-act-number" aria-hidden="true">
                    {index < act ? "✓" : String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <small>Act {String(index + 1).padStart(2, "0")}</small>
                    <strong>{label}</strong>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="dna-sidebar-bottom">
            <span aria-hidden="true">✧</span>
            <p>
              There’s no right taste.
              <br />
              Only yours.
            </p>
            <small>Change any choice before you finish.</small>
          </div>
        </aside>
        <main id="dna-content" className="dna-main" tabIndex={-1}>
          <div
            className="dna-mobile-progress"
            aria-label={`Act ${act + 1} of 4: ${ACTS[act]}`}
          >
            <span>{String(act + 1).padStart(2, "0")} / 04</span>
            <strong>{ACTS[act]}</strong>
          </div>
          <div
            className="dna-progress-track"
            role="progressbar"
            aria-label="Current onboarding act"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={act + 1}
          >
            <span style={{ width: `${(act + 1) * 25}%` }} />
          </div>
          <div className="dna-scene" inert={phase !== "idle" || busy}>
            {children}
          </div>
          <div className="dna-save-status" role="status">
            {status}
          </div>
          <details className="dna-credits">
            <summary>Catalogue & artwork credits</summary>
            <div>
              <a
                href="https://www.themoviedb.org"
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={`${import.meta.env.BASE_URL}credits/tmdb-approved.svg`}
                  alt="The Movie Database"
                  width="100"
                  height="14"
                />
              </a>
              <p>
                This product uses the TMDB API but is not endorsed or certified
                by TMDB.
              </p>
              <p>
                Provider preferences do not guarantee movie availability.
                Curated welcome artwork is used when the live catalogue is
                unavailable.
              </p>
            </div>
          </details>
        </main>
      </div>
      <footer className="dna-navigation">
        <div>
          <button
            className="dna-back"
            type="button"
            onClick={onBack}
            disabled={busy || phase !== "idle" || stage === "opening"}
          >
            ← Back
          </button>
          <span className="dna-navigation-caption">
            {act === 3
              ? "Your choices. Your starting point."
              : "Make it yours. Or keep an open mind."}
          </span>
        </div>
        <div>
          <button
            type="button"
            className="dna-skip"
            onClick={onSkip}
            disabled={busy || phase !== "idle"}
          >
            {stage === "reveal"
              ? "Finish for now"
              : stage === "opening"
                ? "Skip preferences"
                : "Skip"}
          </button>
          <button
            type="button"
            className="dna-primary"
            onClick={onContinue}
            disabled={busy || phase !== "idle"}
          >
            {busy
              ? "Saving…"
              : stage === "reveal"
                ? "Enter SHIORI"
                : stage === "opening"
                  ? "Discover my DNA"
                  : "Continue"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
