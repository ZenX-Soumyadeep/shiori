import { useState } from "react";
import { Link } from "react-router";
import GlassOverlay from "../../components/glass/GlassOverlay";
import { useCatalogResource } from "../onboarding/onboarding.hooks";
import type { CatalogMovie } from "../../services/movieCatalog/movieCatalog.types";
import {
  appNavigation,
  appPath,
} from "../../components/navigation/navigation.config";
import AppIcon from "../../components/navigation/AppIcon";
import { useAppContext } from "../app/AppContext";
export default function GlobalSearch({ onDismiss }: { onDismiss: () => void }) {
  const [query, setQuery] = useState(""),
    normalized = query.trim(),
    { preview, openDetails } = useAppContext();
  const result = useCatalogResource<CatalogMovie[]>(
    `aura-search-${normalized}`,
    [],
    (c, s) =>
      normalized.length >= 2 ? c.search(normalized, s) : Promise.resolve([]),
    300,
  );
  return (
    <GlassOverlay title="Find your next story" onDismiss={onDismiss} wide>
      <label className="aura-search-label" htmlFor="aura-global-search">
        Search movies
      </label>
      <div className="aura-search-input">
        <AppIcon name="search" />
        <input
          id="aura-global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, 120))}
          autoComplete="off"
          placeholder="A title, a memory, a movie…"
          autoFocus
          aria-describedby="aura-search-status"
        />
      </div>
      <p
        id="aura-search-status"
        className="aura-small"
        role="status"
        aria-live="polite"
      >
        {normalized.length < 2
          ? "Type at least two characters to search the movie catalogue."
          : result.loading
            ? "Searching TMDB…"
            : result.error || `${result.data.length} movie results.`}
      </p>
      {normalized.length >= 2 && result.error && (
        <button
          type="button"
          className="aura-subtle-button"
          onClick={result.retry}
        >
          Retry search
        </button>
      )}
      {normalized.length >= 2 &&
        !result.loading &&
        !result.error &&
        !result.data.length && <p>No movies found. Try another title.</p>}
      {normalized.length >= 2 && result.data.length > 0 && (
        <ul className="aura-search-results">
          {result.data.map((movie) => (
            <li key={movie.id}>
              <button
                type="button"
                onClick={() => {
                  onDismiss();
                  openDetails(movie.id);
                }}
              >
                {movie.posterUrl ? (
                  <img
                    src={movie.posterUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width="44"
                    height="66"
                    onError={(e) => {
                      e.currentTarget.hidden = true;
                    }}
                  />
                ) : (
                  <span className="aura-search-missing" aria-hidden="true">
                    栞
                  </span>
                )}
                <span>
                  <strong>{movie.title}</strong>
                  <small>{movie.year || "Year unavailable"}</small>
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <h3>Go somewhere</h3>
      <div className="aura-quick-links">
        {appNavigation.map((item) => (
          <Link
            key={item.id}
            to={appPath(preview, item.id)}
            onClick={onDismiss}
          >
            <AppIcon name={item.icon} />
            {item.name}
          </Link>
        ))}
      </div>
    </GlassOverlay>
  );
}
