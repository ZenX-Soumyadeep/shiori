import MovieCard from "../../components/movies/MovieCard";
import type { CatalogMovie } from "../../services/movieCatalog/movieCatalog.types";
import { useAppContext } from "../app/AppContext";
export default function RecommendationShelf({
  title,
  subtitle,
  movies,
  loading,
  error,
  retry,
}: {
  title: string;
  subtitle: string;
  movies: CatalogMovie[];
  loading: boolean;
  error: string;
  retry: () => void;
}) {
  const { openDetails } = useAppContext();
  return (
    <section className="aura-shelf" aria-label={title}>
      <header className="aura-section-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <span className="aura-section-mark" aria-hidden="true">
          ↗
        </span>
      </header>
      {loading ? (
        <div
          className="aura-shelf-grid"
          role="status"
          aria-label={`Loading ${title}`}
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div className="aura-poster aura-skeleton" key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="aura-inline-state" role="status">
          <p>{error}</p>
          <button type="button" className="aura-subtle-button" onClick={retry}>
            Retry catalogue
          </button>
        </div>
      ) : movies.length ? (
        <div className="aura-shelf-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} onDetails={openDetails} />
          ))}
        </div>
      ) : (
        <p className="aura-inline-state">
          No additional movies matched this shelf. Adjust Cinema DNA or explore
          the catalogue.
        </p>
      )}
    </section>
  );
}
