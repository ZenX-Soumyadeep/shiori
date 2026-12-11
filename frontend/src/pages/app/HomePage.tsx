import { Link } from "react-router";
import { useAppContext } from "../../features/app/AppContext";
import { useCatalogResource } from "../../features/onboarding/onboarding.hooks";
import type {
  CatalogGenre,
  CatalogMovie,
} from "../../services/movieCatalog/movieCatalog.types";
import FeaturedSpotlight from "../../features/home/FeaturedSpotlight";
import RecommendationShelf from "../../features/home/RecommendationShelf";
import {
  loadDnaRecommendations,
  uniqueShelf,
} from "../../features/home/home.model";
import OpticalGlass from "../../components/glass/OpticalGlass";
import AppIcon from "../../components/navigation/AppIcon";
import { appPath } from "../../components/navigation/navigation.config";
import "../../styles/home.css";

export default function HomePage() {
  const { preview, profile, preferences, preferenceError, openUtility } =
    useAppContext();
  const popular = useCatalogResource<CatalogMovie[]>(
    "aura-popular",
    [],
    (c, s) => c.popular(s),
  );
  const genres = useCatalogResource<CatalogGenre[]>("aura-genres", [], (c, s) =>
    c.genres(s),
  );
  const dnaKey = JSON.stringify(preferences),
    personalized =
      !!preferences &&
      (preferences.genreIds.length > 0 ||
        preferences.languageCodes.length > 0 ||
        preferences.providerIds.length > 0 ||
        preferences.runtime !== "any");
  const dna = useCatalogResource<CatalogMovie[]>(
    `aura-dna-${dnaKey}`,
    [],
    (c, s) => loadDnaRecommendations(c, preferences, s),
  );
  const exploring = useCatalogResource<CatalogMovie[]>(
    "aura-explore",
    [],
    (c, s) =>
      c.recommendations ? c.recommendations({ page: 2 }, s) : c.popular(s),
  );
  const beyond = useCatalogResource<CatalogMovie[]>(
    `aura-beyond-${dnaKey}-${genres.data.map((g) => g.id).join()}`,
    [],
    (c, s) => {
      const alternatives = genres.data
        .filter((g) => !preferences?.genreIds.includes(g.id))
        .slice(-3)
        .map((g) => g.id);
      return c.recommendations
        ? c.recommendations({ genreIds: alternatives, page: 3 }, s)
        : c.popular(s);
    },
  );
  const featured = popular.data.slice(0, 5),
    picks = uniqueShelf(dna.data, featured, 6),
    continued = uniqueShelf(exploring.data, [...featured, ...picks], 6),
    popularShelf = uniqueShelf(popular.data, [...picks, ...continued], 6),
    unexpected = uniqueShelf(
      beyond.data,
      [...picks, ...continued, ...popularShelf, ...featured],
      6,
    );
  return (
    <div className="aura-home">
      <header className="aura-welcome">
        <div>
          <p className="aura-eyebrow">Your cinema. Your people.</p>
          <h1>
            {profile?.displayName
              ? `Welcome back, ${profile.displayName}.`
              : "Make room for a great story."}
          </h1>
          <p>
            {personalized
              ? "A little of what you love. A little of what’s next."
              : "Discover something new. Your next movie night starts here."}
          </p>
        </div>
        <button
          type="button"
          className="aura-dna-link"
          onClick={() => openUtility("profile")}
        >
          <span aria-hidden="true">✦</span> Your Cinema DNA{" "}
          <span aria-hidden="true">↗</span>
        </button>
      </header>
      {preferenceError && (
        <p className="aura-small" role="status">
          {preferenceError} Open-discovery recommendations are shown.
        </p>
      )}
      {popular.loading ? (
        <section
          className="aura-spotlight aura-skeleton"
          aria-label="Loading featured movies"
          role="status"
        >
          <span className="aura-sr-only">Loading featured movies…</span>
        </section>
      ) : (
        <>
          <FeaturedSpotlight movies={featured} genres={genres.data} />
          {popular.error && (
            <div className="aura-inline-state" role="status">
              {popular.error}{" "}
              <button
                type="button"
                className="aura-subtle-button"
                onClick={popular.retry}
              >
                Retry spotlight
              </button>
            </div>
          )}
        </>
      )}
      <RecommendationShelf
        title={personalized ? "Picked for your DNA" : "Your next discovery"}
        subtitle={
          personalized
            ? "Selected genres, languages and supported viewing preferences. No invented match scores."
            : "An open invitation to explore. Shape Cinema DNA whenever you’re ready."
        }
        movies={picks}
        loading={dna.loading}
        error={dna.error}
        retry={dna.retry}
      />
      <div className="aura-widgets">
        <OpticalGlass material="smoked" className="aura-arena-widget">
          <div className="aura-widget-orbit" aria-hidden="true">
            <AppIcon name="arena" />
          </div>
          <div>
            <p className="aura-eyebrow">Cinema Arena</p>
            <h2>
              Different tastes.
              <br />
              One shared decision.
            </h2>
            <p>
              Find your next movie together. Rooms and invitations will appear
              when collaboration is connected.
            </p>
            <Link className="aura-text-link" to={appPath(preview, "arena")}>
              Enter Cinema Arena <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </OpticalGlass>
        <OpticalGlass material="smoked" className="aura-planner-widget">
          <div className="aura-calendar" aria-hidden="true">
            <span>MOVIE NIGHT</span>
            <strong>＋</strong>
            <small>Your next chapter</small>
          </div>
          <div>
            <p className="aura-eyebrow">The planner</p>
            <h2>
              Save a night.
              <br />
              Make it a memory.
            </h2>
            <p>No movie nights are connected yet.</p>
            <Link className="aura-text-link" to={appPath(preview, "planner")}>
              Open Planner <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </OpticalGlass>
      </div>
      <RecommendationShelf
        title="Continue discovering"
        subtitle="More stories from the catalogue, ready when you are."
        movies={continued}
        loading={exploring.loading}
        error={exploring.error}
        retry={exploring.retry}
      />
      <RecommendationShelf
        title="Popular on TMDB"
        subtitle="Catalogue popularity, not a live SHIORI activity feed."
        movies={popularShelf}
        loading={popular.loading}
        error={popular.error}
        retry={popular.retry}
      />
      <RecommendationShelf
        title={
          personalized
            ? "Beyond your usual preferences"
            : "Explore another direction"
        }
        subtitle="Step outside the familiar with a different catalogue selection."
        movies={unexpected}
        loading={beyond.loading}
        error={beyond.error}
        retry={beyond.retry}
      />
      <footer className="aura-home-footer">
        <span>SHIORI 栞 · Your Cinema. Your People.</span>
        <span>No movies are hosted or streamed by SHIORI.</span>
      </footer>
    </div>
  );
}
