export interface HeroArtwork {
  id: string;
  title: string;
  imageUrl: string | null;
}

const artworkBase = `${import.meta.env.BASE_URL}artwork/`;

// A curated visual collection, not live trending results.
export const CURATED_HERO_ARTWORK: readonly HeroArtwork[] = [
  {
    id: "arrival-2016",
    title: "Arrival",
    imageUrl: `${artworkBase}arrival.jpg`,
  },
  {
    id: "spirited-away-2001",
    title: "Spirited Away",
    imageUrl: `${artworkBase}spirited-away.jpg`,
  },
  {
    id: "grand-budapest-hotel-2014",
    title: "The Grand Budapest Hotel",
    imageUrl: `${artworkBase}grand-budapest-hotel.jpg`,
  },
  {
    id: "spider-verse-2018",
    title: "Spider-Man: Into the Spider-Verse",
    imageUrl: `${artworkBase}spider-verse.jpg`,
  },
];
