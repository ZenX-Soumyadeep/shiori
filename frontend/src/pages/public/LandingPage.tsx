import HeroScene from "../../features/landing/HeroScene";
import IntroLoader from "../../features/landing/IntroLoader";
import LandingNavbar from "../../features/landing/LandingNavbar";
import LandingSections, {
  LandingFooter,
} from "../../features/landing/LandingSections";

import "../../styles/landing.css";

export default function LandingPage() {
  return (
    <div className="shiori-landing">
      <a className="landing-skip-link" href="#main-content">
        Skip to main content
      </a>

      <IntroLoader />
      <LandingNavbar />

      <main id="main-content" className="landing-main" tabIndex={-1}>
        <section
          id="home"
          className="landing-hero"
          aria-labelledby="hero-title"
          tabIndex={-1}
        >
          <HeroScene />

          <div className="hero-content">
            <div className="hero-heading">
              <p className="hero-eyebrow">For your next movie night</p>

              <h1 id="hero-title" className="hero-title">
                Different tastes.
                <span>One great movie.</span>
              </h1>
            </div>

            <div className="hero-support">
              <p className="hero-description">
                <span>Discover together. Decide together.</span>
                <span>Make every movie night count.</span>
              </p>

              <p className="hero-artwork-credit">
                Curated film artwork ·{" "}
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TMDB, opens in a new tab"
                >
                  TMDB
                </a>
              </p>
            </div>
          </div>
        </section>

        <LandingSections />
      </main>

      <LandingFooter />
    </div>
  );
}
