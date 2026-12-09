import type {
  CatalogGenre,
  CatalogLanguage,
  CatalogMovie,
  CatalogProvider,
} from "../../services/movieCatalog/movieCatalog.types";
import { MOODS, preferenceSummary } from "./onboarding.model";
import type { OnboardingPreferences } from "./onboarding.types";
import { Poster } from "./CatalogUi";

export function CinemaDnaReveal({
  draft,
  genres,
  languages,
  providers,
  movies,
  onEdit,
}: {
  draft: OnboardingPreferences;
  genres: CatalogGenre[];
  languages: CatalogLanguage[];
  providers: CatalogProvider[];
  movies: Map<number, CatalogMovie>;
  onEdit: () => void;
}) {
  const summary = preferenceSummary(draft);
  const genreNames = draft.genreIds.map(
    (id) => genres.find((g) => g.id === id)?.name ?? `Genre #${id}`,
  );
  const languageNames = draft.languageCodes.map(
    (code) =>
      languages.find((l) => l.code === code)?.name ??
      new Intl.DisplayNames(["en"], { type: "language" }).of(code) ??
      code,
  );
  const moodNames = draft.moodIds.map(
    (id) => MOODS.find((m) => m.id === id)?.label ?? id,
  );
  const companyNames = draft.company.map(
    (v) =>
      ({
        solo: "Solo",
        friends: "Friends",
        family: "Family",
        partner: "Partner",
      })[v],
  );
  const runtimeNames = {
    any: "Any runtime",
    short: "Under 90 minutes",
    feature: "90–150 minutes",
    epic: "Over 150 minutes",
  };
  const lines = [
    genreNames,
    languageNames,
    moodNames,
    [runtimeNames[draft.runtime], ...companyNames],
  ];
  const sparks = Math.min(32, Math.max(8, summary.selections * 2));
  return (
    <section className="dna-reveal" aria-labelledby="dna-scene-title">
      <div className="dna-reveal-top">
        <div>
          <p className="dna-eyebrow">Act IV · Made of your choices</p>
          <h1 id="dna-scene-title" tabIndex={-1}>
            This is your
            <br />
            <em>Cinema DNA.</em>
          </h1>
          <p className="dna-lede">{summary.title}</p>
          <span className="dna-profile-label">{summary.label}</span>
        </div>
        <div className="dna-orb">
          <svg
            viewBox="0 0 360 360"
            role="img"
            aria-label="Abstract Cinema DNA visualization shaped by your preference selections"
          >
            <defs>
              <linearGradient id="dna-spectrum" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--amber)" />
                <stop offset="1" stopColor="var(--dna-accent)" />
              </linearGradient>
            </defs>
            <circle cx="180" cy="180" r="156" className="dna-orb-ring" />
            <circle
              cx="180"
              cy="180"
              r="126"
              className="dna-orb-ring dna-orb-ring-inner"
            />
            <g className="dna-helix">
              {Array.from({ length: sparks }, (_, i) => {
                const y = 67 + (i * 226) / Math.max(1, sparks - 1);
                const x = Math.sin(i * 0.55) * 58;
                return (
                  <g key={i} style={{ animationDelay: `${i * 28}ms` }}>
                    <path
                      d={`M ${180 + x} ${y} Q 180 ${y + 12} ${180 - x} ${y}`}
                      stroke="url(#dna-spectrum)"
                    />
                    <circle cx={180 + x} cy={y} r="4" fill="var(--amber)" />
                    <circle
                      cx={180 - x}
                      cy={y}
                      r="3"
                      fill="var(--dna-accent)"
                    />
                  </g>
                );
              })}
            </g>
            <text x="180" y="337" textAnchor="middle">
              SHIORI · YOUR CINEMA SIGNATURE
            </text>
          </svg>
          <span className="dna-orb-aura" />
        </div>
      </div>
      <div className="dna-profile-grid">
        {[
          "Your genres",
          "Your languages",
          "Your moods",
          "Your movie nights",
        ].map((label, i) => (
          <article className="dna-profile-card" key={label}>
            <span className="dna-card-index">0{i + 1}</span>
            <h2>{label}</h2>
            <div>
              {lines[i]?.length ? (
                lines[i]?.map((name) => (
                  <span className="dna-profile-tag" key={name}>
                    {name}
                  </span>
                ))
              ) : (
                <p>Open to discovery</p>
              )}
            </div>
          </article>
        ))}
      </div>
      {draft.favouriteMovieIds.length > 0 && (
        <div className="dna-reveal-favourites">
          <h2>The movies that made your mix</h2>
          <ul>
            {draft.favouriteMovieIds.map((id) => (
              <li key={id}>
                <Poster src={movies.get(id)?.posterUrl ?? null} />
                <span>{movies.get(id)?.title ?? `Movie #${id}`}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="dna-reveal-streaming">
        <span>
          Watching from{" "}
          <strong>
            {new Intl.DisplayNames(["en"], { type: "region" }).of(
              draft.region,
            ) ?? draft.region}
          </strong>
        </span>
        <p>
          {draft.providerIds.length
            ? draft.providerIds
                .map(
                  (id) =>
                    providers.find((p) => p.id === id)?.name ??
                    `Provider #${id}`,
                )
                .join(" · ")
            : "No provider preference"}
        </p>
        <small>Provider selection does not confirm availability.</small>
      </div>
      <div className="dna-reveal-note">
        <p>
          A starting point, not a label. This profile is a summary of your
          selections, with no AI personality score or compatibility percentage.
        </p>
        <button type="button" className="dna-text-button" onClick={onEdit}>
          Edit preferences ↗
        </button>
      </div>
    </section>
  );
}
