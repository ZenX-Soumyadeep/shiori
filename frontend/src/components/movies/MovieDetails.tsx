import { useCatalogResource } from "../../features/onboarding/onboarding.hooks";
import { useMovieActions } from "./MovieActions";
import { useAppContext } from "../../features/app/AppContext";
import type {
  CatalogMovie,
  CatalogVideo,
  MovieAvailability,
} from "../../services/movieCatalog/movieCatalog.types";
import GlassOverlay from "../glass/GlassOverlay";

export default function MovieDetails({
  id,
  onDismiss,
}: {
  id: number;
  onDismiss: () => void;
}) {
  const { preferences } = useAppContext(),
    region = preferences?.region ?? "IN",
    actions = useMovieActions(id);
  const detail = useCatalogResource<CatalogMovie | null>(
    `aura-detail-${id}`,
    null,
    (c, signal) => c.movie(id, signal),
  );
  const extras = useCatalogResource<{
    videos: CatalogVideo[];
    availability: MovieAvailability | null;
    errors: string[];
  }>(
    `aura-extra-${id}-${region}`,
    { videos: [], availability: null, errors: [] },
    async (c, signal) => {
      const [v, p] = await Promise.allSettled([
        c.videos ? c.videos(id, signal) : Promise.resolve([]),
        c.availability
          ? c.availability(id, region, signal)
          : Promise.resolve(null),
      ]);
      return {
        videos: v.status === "fulfilled" ? v.value : [],
        availability: p.status === "fulfilled" ? p.value : null,
        errors: [
          v.status === "rejected" ? "Trailers could not be loaded." : "",
          p.status === "rejected"
            ? "Regional availability could not be loaded."
            : "",
        ].filter(Boolean),
      };
    },
  );
  return (
    <GlassOverlay
      title={detail.data?.title ?? "Movie details"}
      onDismiss={onDismiss}
      wide
    >
      {detail.loading ? (
        <p role="status">Loading movie details…</p>
      ) : detail.error ? (
        <div role="alert">
          <p>{detail.error}</p>
          <button type="button" onClick={detail.retry}>
            Retry details
          </button>
        </div>
      ) : !detail.data ? (
        <p>No movie details are available.</p>
      ) : (
        <>
          {detail.data.backdropUrl && (
            <img
              className="aura-detail-backdrop"
              src={detail.data.backdropUrl}
              alt=""
              width="1280"
              height="720"
              decoding="async"
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
            />
          )}
          <p className="aura-muted">
            {detail.data.year}
            {detail.data.runtime ? ` · ${detail.data.runtime} min` : ""}
            {detail.data.language
              ? ` · ${detail.data.language.toUpperCase()}`
              : ""}
          </p>
          <p>
            {detail.data.overview ||
              "A synopsis is not available for this movie."}
          </p>
          <div className="aura-personal-actions">
            {(["like", "dislike", "wishlist", "watched"] as const).map(
              (action) => (
                <button
                  type="button"
                  className="aura-subtle-button"
                  key={action}
                  disabled={!actions.available || actions.pending}
                  aria-pressed={!!actions.value[action]}
                  onClick={() => actions.toggle(action)}
                >
                  {action === "wishlist"
                    ? "Wishlist"
                    : action.charAt(0).toUpperCase() + action.slice(1)}
                  {actions.value[action] ? " ✓" : ""}
                </button>
              ),
            )}
            <button type="button" disabled>
              Rewatch · pending
            </button>
            <button type="button" disabled>
              Remind · pending
            </button>
          </div>
          <p className="aura-small" role="status">
            {actions.error ||
              (actions.pending
                ? "Waiting for server acknowledgement…"
                : actions.preview
                  ? "Personal actions are temporary for this preview; they reset on reload."
                  : !actions.available
                    ? "Personal movie saving requires the account service. No changes have been saved."
                    : "Personal actions are separate from Cinema Arena voting.")}
          </p>
          <h3>Trailers</h3>
          {extras.loading ? (
            <p role="status">Loading trailer and provider information…</p>
          ) : (
            <>
              {extras.data.errors.map((error) => (
                <p key={error} role="status">
                  {error}
                </p>
              ))}
              {extras.data.videos.slice(0, 2).map((v) => (
                <a
                  className="aura-text-link"
                  key={v.url}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {v.name}
                  {v.official ? " · official" : ""} ↗
                </a>
              ))}
              {!extras.data.videos.length && (
                <p className="aura-muted">
                  No trailer is available from the catalogue.
                </p>
              )}
            </>
          )}
          <h3>Where to watch · {region}</h3>
          <p className="aura-small">
            Availability data by JustWatch via TMDB. Listings can change; SHIORI
            does not host or stream movies.
          </p>
          {extras.data.availability ? (
            <>
              {(
                [
                  ["Subscription", extras.data.availability.subscription],
                  ["Rent", extras.data.availability.rent],
                  ["Buy", extras.data.availability.buy],
                ] as const
              ).map(([kind, providers]) =>
                providers.length ? (
                  <p key={kind}>
                    {kind}: {providers.map((p) => p.name).join(", ")}
                  </p>
                ) : null,
              )}
              {extras.data.availability.link ? (
                <a
                  className="aura-text-link"
                  href={extras.data.availability.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Check current availability on TMDB ↗
                </a>
              ) : (
                <p className="aura-muted">
                  No regional availability link is listed.
                </p>
              )}
            </>
          ) : (
            !extras.loading && (
              <p className="aura-muted">
                Regional availability is unavailable.
              </p>
            )
          )}
          {extras.error && <p role="alert">{extras.error}</p>}
        </>
      )}
    </GlassOverlay>
  );
}
