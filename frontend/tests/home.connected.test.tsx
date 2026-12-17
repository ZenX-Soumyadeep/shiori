import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { MotionProvider } from "../src/features/motion/MotionProvider";
import HomeQuickActions, { TextRoll } from "../src/features/home/HomeQuickActions";
import HomeBackground from "../src/features/home/HomeBackground";
import { OrbitMovie } from "../src/pages/app/HomePage";
import type { CatalogMovie } from "../src/services/movieCatalog/movieCatalog.types";

const movie: CatalogMovie = {
  id: 42,
  title: "Private Movie Title",
  year: "2024",
  language: "en",
  posterUrl: "https://image.tmdb.org/t/p/w342/private-poster.jpg",
  backdropUrl: null,
  genreIds: [18],
};

describe("connected Home motion and menu markup", () => {
  test("quick actions preserve their accessible disclosure control", () => {
    const output = renderToStaticMarkup(
      <MemoryRouter>
        <MotionProvider>
          <HomeQuickActions
            preview
            onAskAi={() => undefined}
            onStartMovieNight={() => undefined}
          />
        </MotionProvider>
      </MemoryRouter>,
    );
    expect(output).toContain('aria-label="Open quick actions"');
    expect(output).toContain('aria-controls="home-quick-actions"');
    expect(output).toContain('aria-expanded="false"');
  });

  test("TextRoll exposes one accessible label and keeps the 35 ms character baseline", () => {
    const output = renderToStaticMarkup(
      <MemoryRouter>
        <MotionProvider>
          <button type="button" aria-label="Start a movie night">
            <TextRoll label="Start a movie night" />
          </button>
        </MotionProvider>
      </MemoryRouter>,
    );
    expect(output).toContain('aria-label="Start a movie night"');
    expect(output).toContain('aria-hidden="true"');
    expect(output).toContain("--roll-delay:35.0ms");
    expect(output).toContain("\u00a0");
  });

  test("the atmosphere uses the single non-interactive Fog background", () => {
    const output = renderToStaticMarkup(<HomeBackground />);
    expect(output).toContain('data-paused="false"');
    expect(output).toContain("home-background-fog");
    expect(output).toContain('aria-hidden="true"');
  });

  test("the catalogue orbit keeps movie identity and artwork visible", () => {
    const orbit = renderToStaticMarkup(
      <OrbitMovie movie={movie} position={0} active onSelect={() => undefined} onOpen={() => undefined} />,
    );
    expect(orbit).toContain(movie.title);
    expect(orbit).toContain("private-poster.jpg");
    expect(orbit).toContain("<img");
  });

  test("pausing the background does not zero every Home transition", async () => {
    const [css, backgroundCss, component, appShell] = await Promise.all([
      readFile(new URL("../src/styles/home-connected.css", import.meta.url), "utf8"),
      readFile(new URL("../src/features/home/home-background.css", import.meta.url), "utf8"),
      readFile(new URL("../src/features/home/HomeQuickActions.tsx", import.meta.url), "utf8"),
      readFile(new URL("../src/layouts/AppShell.tsx", import.meta.url), "utf8"),
    ]);
    expect(component).toContain("distance * 35");
    expect(component).toContain("stagger(motionTokens.textRoll.stagger");
    expect(component).toContain("useAnimeInteraction");
    expect(css).toContain("translateY(100%)");
    expect(backgroundCss).toContain("position: fixed");
    expect(backgroundCss).toContain("member-shell > .home-background");
    expect(appShell).toContain("<HomeBackground");
    expect(component).toContain("setTriggerHovered(true)");
    expect(css).toContain("@media (max-width: 380px)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).not.toContain('.home-connected[data-motion-paused="true"] *');
    expect(css).toContain('.home-connected[data-motion-paused="true"] .home-orbit-ring');
    expect(css).not.toContain("transition-duration: 0s !important");
  });
});
