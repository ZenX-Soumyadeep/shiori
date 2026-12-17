import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource-variable/space-grotesk";

import type { CSSProperties } from "react";

import useLandingArtwork from "./useLandingArtwork";
import Entrance from "./Entrance";
import Interior from "./Interior";
import Navbar from "./Navbar";
import IntroLoader from "../IntroLoader";
import "./cinema.css";

export default function CinemaLanding({
  suspended = false,
  preview = false,
}: {
  suspended?: boolean;
  preview?: boolean;
}) {
  const artwork = useLandingArtwork({ suspended });

  return (
    <div
      className="cinema-landing"
      style={{
        "--cinema-body": '"Space Grotesk Variable", "Space Grotesk", Arial, sans-serif',
        "--cinema-display": '"Barlow Condensed", "Arial Narrow", Arial, sans-serif',
      } as CSSProperties}
    >
      <IntroLoader preview={preview} />
      <Navbar suspended={suspended} />
      <Entrance items={artwork.items} suspended={suspended} />
      <Interior items={artwork.items} suspended={suspended} />
      {artwork.error && (
        <span className="cinema-sr-only" role="status">
          Movie artwork is unavailable. SHIORI’s cinema story is still available.
        </span>
      )}
    </div>
  );
}
