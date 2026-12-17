import { describe, expect, test } from "bun:test";
import type { CatalogMovie } from "../src/services/movieCatalog/movieCatalog.types";
import {
  FALLBACK_ARTWORK,
  landingMovies,
  selectLandingArtwork,
} from "../src/features/landing/cinema/artwork";

const movie = (overrides: Partial<CatalogMovie> = {}): CatalogMovie => ({
  id: 17,
  title: "Example Film",
  year: "2024",
  posterUrl: "https://image.tmdb.org/t/p/w342/example-poster.jpg",
  backdropUrl: "https://image.tmdb.org/t/p/w1280/example-backdrop.jpg",
  genreIds: [],
  language: "en",
  ...overrides,
});

describe("landing catalogue artwork", () => {
  test("keeps each movie ID, title, poster and backdrop on the same item", () => {
    const items = landingMovies([
      movie(),
      movie({
        id: 18,
        title: "Second Film",
        posterUrl: "https://image.tmdb.org/t/p/w342/second-poster.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/w1280/second-backdrop.jpg",
      }),
    ]);

    expect(items.map(({ id, title, posterUrl, backdropUrl }) => ({
      id,
      title,
      posterUrl,
      backdropUrl,
    }))).toEqual([
      {
        id: 17,
        title: "Example Film",
        posterUrl: "https://image.tmdb.org/t/p/w342/example-poster.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/w1280/example-backdrop.jpg",
      },
      {
        id: 18,
        title: "Second Film",
        posterUrl: "https://image.tmdb.org/t/p/w342/second-poster.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/w1280/second-backdrop.jpg",
      },
    ]);
  });

  test("filters duplicate IDs and titles and fills a short result with fallbacks", () => {
    const items = landingMovies([
      movie(),
      movie({ id: 19, title: " example film " }),
      movie({ id: 17, title: "Different title" }),
      movie({ id: 20, title: "Second Film" }),
    ]);
    const selected = selectLandingArtwork(items, 0, 4);

    expect(items.map((item) => item.id)).toEqual([17, 20]);
    expect(selected).toHaveLength(4);
    expect(selected.slice(0, 2)).toEqual(items);
    expect(selected.slice(2)).toEqual(FALLBACK_ARTWORK.slice(0, 2));
  });

  test("uses the available image crop when one TMDB image is missing", () => {
    const item = landingMovies([
      movie({ posterUrl: null, backdropUrl: "https://image.tmdb.org/t/p/w1280/wide.jpg" }),
    ])[0];

    expect(item?.posterUrl).toBe("https://image.tmdb.org/t/p/w1280/wide.jpg");
    expect(item?.backdropUrl).toBe("https://image.tmdb.org/t/p/w1280/wide.jpg");
  });

  test("rotates within the bounded list without creating a new movie record", () => {
    const items = landingMovies([
      movie(),
      movie({ id: 18, title: "Second Film" }),
      movie({ id: 19, title: "Third Film" }),
    ]);

    expect(selectLandingArtwork(items, 1, 2)).toEqual([items[1], items[2]]);
    expect(selectLandingArtwork(items, 2, 2)).toEqual([items[2], items[0]]);
  });
});
