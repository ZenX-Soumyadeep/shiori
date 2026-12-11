import { useState } from "react";
import { CURATED_HERO_ARTWORK } from "../landing/heroArtwork";
import type { CatalogMovie } from "../../services/movieCatalog/movieCatalog.types";
import { Poster } from "./CatalogUi";

const TOUR = [
  {
    name: "Discover",
    number: "01",
    title: "Find your next obsession.",
    detail:
      "Explore stories through the genres, languages and moods you choose. Your preferences are a starting point, never a box.",
    icon: "✧",
  },
  {
    name: "Cinema Arena",
    number: "02",
    title: "Different tastes. One decision.",
    detail:
      "Nominate together, vote privately and let the collective result guide movie night. The host cannot replace the winner.",
    icon: "◈",
  },
  {
    name: "Planner",
    number: "03",
    title: "Make a night of it.",
    detail:
      "The planned shared space for turning your group's movie choice into a movie-night plan.",
    icon: "↗",
  },
  {
    name: "Library",
    number: "04",
    title: "Keep the stories that matter.",
    detail:
      "A planned home for your watchlist and viewing history, separate from your Arena votes.",
    icon: "▥",
  },
];
export function OpeningScene({
  movies,
  onBegin,
  onAtmosphere,
  onArtwork,
}: {
  movies: CatalogMovie[];
  onBegin: () => void;
  onAtmosphere: (m: CatalogMovie) => void;
  onArtwork?: (url: string | null) => void;
}) {
  const [tour, setTour] = useState<number | null>(null);
  const artworks = movies.length
    ? movies
        .slice(0, 4)
        .map((m) => ({
          id: String(m.id),
          title: m.title,
          imageUrl: m.posterUrl,
        }))
    : CURATED_HERO_ARTWORK;
  const card = tour === null ? null : TOUR[tour];
  return (
    <section className="dna-opening" aria-labelledby="dna-scene-title">
      <div className="dna-welcome-copy">
        <p className="dna-eyebrow">A story only you can write</p>
        <h1 id="dna-scene-title" tabIndex={-1}>
          Every great story
          <br />
          starts with <em>you.</em>
        </h1>
        <p className="dna-lede">
          The films you love. The worlds you escape to.
          <br />
          Let’s find the cinema that feels like you.
        </p>
        <button className="dna-primary" type="button" onClick={onBegin}>
          Discover my DNA <span aria-hidden="true">↗</span>
        </button>
        <p className="dna-whisper">
          Four acts. No wrong answers. Every choice is optional.
        </p>
      </div>
      <div
        className="dna-ticket-stage"
        aria-label={
          movies.length ? "Popular movies from TMDB" : "Curated welcome artwork"
        }
      >
        <div className="dna-ticket-orbit" aria-hidden="true" />
        {artworks.map((art, index) => (
          <button
            key={art.id}
            className={`dna-glass-ticket dna-glass-ticket-${index}`}
            type="button"
            aria-label={`Explore the atmosphere of ${art.title}`}
            onPointerEnter={() => {
              const movie = movies[index];
              if (movie) onAtmosphere(movie);
              else onArtwork?.(art.imageUrl);
            }}
            onFocus={() => {
              const movie = movies[index];
              if (movie) onAtmosphere(movie);
              else onArtwork?.(art.imageUrl);
            }}
            onClick={() => {
              const movie = movies[index];
              if (movie) onAtmosphere(movie);
              else onArtwork?.(art.imageUrl);
            }}
          >
            <Poster src={art.imageUrl} />
            <span className="dna-ticket-bevel" />
            <span className="dna-ticket-label">
              <span>SHIORI · ADMIT ONE</span>
              <strong>{art.title}</strong>
              <span>YOUR NEXT GREAT STORY</span>
            </span>
            <span className="dna-ticket-hole" aria-hidden="true" />
          </button>
        ))}
        <span className="dna-ticket-caption">
          {movies.length
            ? "A glimpse of the movies waiting for you"
            : "Curated artwork · live catalogue optional"}
        </span>
      </div>
      <div className="dna-tour">
        <button
          type="button"
          className="dna-text-button"
          aria-expanded={tour !== null}
          onClick={() => setTour(tour === null ? 0 : null)}
        >
          {tour === null ? "Take a quick look around" : "Close the tour"}{" "}
          <span aria-hidden="true">↗</span>
        </button>
        {card && (
          <div className="dna-tour-panel">
            <nav aria-label="Product tour">
              {TOUR.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  aria-current={tour === index ? "step" : undefined}
                  onClick={() => setTour(index)}
                >
                  {item.name}
                </button>
              ))}
            </nav>
            <div key={card.name} className="dna-tour-story">
              <span aria-hidden="true">{card.icon}</span>
              <div>
                <p className="dna-eyebrow">
                  {card.number} / {card.name}
                </p>
                <h2>{card.title}</h2>
                <p>{card.detail}</p>
                <small>
                  Product overview. Authenticated modules are not connected in
                  this preview.
                </small>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
