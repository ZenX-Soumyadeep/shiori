import { useState, useEffect } from "react";
import type { CatalogMovie } from "../../services/movieCatalog/movieCatalog.types";

export function CatalogNotice({
  error,
  retry,
}: {
  error: string;
  retry: () => void;
}) {
  return (
    <div className="dna-catalog-notice" role="status">
      <p>{error}</p>
      <button type="button" onClick={retry}>
        Try again ↗
      </button>
    </div>
  );
}
export function Poster({
  src,
  className = "",
}: {
  src: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? (
    <img
      className={className}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={`dna-missing-art ${className}`} aria-hidden="true">
      栞
    </span>
  );
}
export function MovieCard({
  movie,
  selected,
  onToggle,
  onAtmosphere,
}: {
  movie: CatalogMovie;
  selected: boolean;
  onToggle: () => void;
  onAtmosphere: (movie: CatalogMovie) => void;
}) {
  return (
    <button
      type="button"
      className="dna-movie-card"
      aria-pressed={selected}
      aria-label={`${selected ? "Remove" : "Select"} ${movie.title}${movie.year ? ` (${movie.year})` : ""}`}
      onClick={onToggle}
      onPointerEnter={() => onAtmosphere(movie)}
      onFocus={() => onAtmosphere(movie)}
    >
      <span className="dna-poster-wrap">
        <Poster src={movie.posterUrl} />
        <span className="dna-selection-mark" aria-hidden="true">
          {selected ? "✓" : "+"}
        </span>
      </span>
      <strong>{movie.title}</strong>
      <span>{movie.year || "Release year unavailable"}</span>
    </button>
  );
}
export function Skeletons({ count = 6 }: { count?: number }) {
  return (
    <div
      className="dna-skeletons"
      role="status"
      aria-label="Loading movie catalogue"
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="dna-skeleton" aria-hidden="true" />
      ))}
      <span className="dna-sr-only">Loading movie catalogue…</span>
    </div>
  );
}
