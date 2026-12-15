import CinemaLanding from "../../features/landing/cinema/CinemaLanding";

import "../../styles/cinema-page.css";

export default function LandingPage({
  authOpen = false,
  preview = false,
}: {
  authOpen?: boolean;
  preview?: boolean;
}) {
  return (
    <div className="cinema-page">
      <a className="cinema-skip-link" href="#discover">
        Skip to main content
      </a>
      <main id="main-content" tabIndex={-1}>
        <CinemaLanding suspended={authOpen} preview={preview} />
      </main>
    </div>
  );
}
