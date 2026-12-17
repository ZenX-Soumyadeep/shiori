import type { CatalogMovie } from "../../../services/movieCatalog/movieCatalog.types";

/** A title, its identifier and its two image crops always travel together. */
export interface LandingArtwork {
  key: string;
  id: number | null;
  title: string;
  year: string;
  posterUrl: string;
  backdropUrl: string;
  mediaType: "movie" | "fallback";
  isFallback: boolean;
}

const asset = (name: string) => `${import.meta.env.BASE_URL}landing/${name}`;

// Unchanged JPEGs extracted in order from FINAL ENTRANCE.html. Each hash is
// SHA-256 of the decoded source image, so the fallback can be checked against
// the supplied reference without retaining Base64 in the application bundle.
const FALLBACK_IMAGES = [
  ["fallback-fantasy.jpg", "c8059cf3a9c46186ed298842425ab97679bcf0c034fd2a57b334545e328a5bad"],
  ["fallback-city.jpg", "fac843e5143a76fe825b41233e81b17980491abd76b460c0e076771a92644d59"],
  ["fallback-city-dark.jpg", "28e73d3e7e6a2bc069a42cd0813523ca5af6c6b7eaaa86884b4a55ad3cd77978"],
  ["fallback-group.jpg", "c7f8df85eb592eb36dc82cfd564d007e7b3c6b0a77b1b6012e58563baac62eff"],
  ["fallback-landscape.jpg", "88ebaf1948e79a80f24a8f5e7bdfaf4cb9d3d817ed4d464515d967d590ce54d7"],
  ["fallback-landscape-dark.jpg", "584a4c165728980e015283b92be1e8f198226447630a2102ee344a7f50d4870d"],
  ["fallback-adventure.jpg", "1d19a0949d5565f0143db7330db270af4715d721f7cb33cc22cb59461aabd2f4"],
  ["fallback-drama.jpg", "08b986374898bd80f420c392eff0737582326642d835ef0f43cba76a38d63813"],
  ["fallback-space.jpg", "ad66db15afcfee26c9a2f5fee66d3b8ae6e1da897680c779fe5f393db5e9f38c"],
] as const;

export const FALLBACK_ARTWORK: readonly LandingArtwork[] = FALLBACK_IMAGES.map(
  ([file], index) => ({
    key: `fallback:${index}`,
    id: null,
    title: `Illustrative cinema scene ${index + 1}`,
    year: "",
    posterUrl: asset(file),
    backdropUrl: asset(file),
    mediaType: "fallback",
    isFallback: true,
  }),
);

const normalizedTitle = (title: string) =>
  title.normalize("NFKC").trim().toLocaleLowerCase("en-US");

/** Use only records that have a usable image, with no repeated title or ID. */
export function landingMovies(movies: readonly CatalogMovie[]): LandingArtwork[] {
  const ids = new Set<number>();
  const titles = new Set<string>();
  const result: LandingArtwork[] = [];
  for (const movie of movies) {
    const id = movie.id;
    const title = movie.title?.trim() ?? "";
    const posterUrl = movie.posterUrl ?? movie.backdropUrl;
    const backdropUrl = movie.backdropUrl ?? movie.posterUrl;
    const titleKey = normalizedTitle(title);
    if (
      !Number.isSafeInteger(id) || id <= 0 || !titleKey ||
      !posterUrl || !backdropUrl || ids.has(id) || titles.has(titleKey)
    ) continue;
    ids.add(id);
    titles.add(titleKey);
    result.push({
      key: `movie:${id}`,
      id,
      title,
      year: movie.year,
      posterUrl,
      backdropUrl,
      mediaType: "movie",
      isFallback: false,
    });
  }
  return result;
}

/** Rotate a bounded set as the five-minute catalogue window advances. */
export function selectLandingArtwork(
  movies: readonly LandingArtwork[],
  windowNumber: number,
  limit = FALLBACK_ARTWORK.length,
): LandingArtwork[] {
  const selected: LandingArtwork[] = [];
  if (movies.length) {
    const offset = ((Math.trunc(windowNumber) % movies.length) + movies.length) % movies.length;
    for (let index = 0; index < Math.min(limit, movies.length); index++) {
      const movie = movies[(offset + index) % movies.length];
      if (movie) selected.push(movie);
    }
  }
  for (const fallback of FALLBACK_ARTWORK) {
    if (selected.length >= limit) break;
    selected.push(fallback);
  }
  return selected;
}
