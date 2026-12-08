export interface CatalogMovie {
  id: number;
  title: string;
  year: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  genreIds: number[];
  language: string;
  overview?: string;
  runtime?: number;
}
export interface DiscoveryPreferences {
  genreIds?: number[];
  language?: string;
  runtime?: { minimum?: number; maximum?: number };
  providerIds?: number[];
  region?: string;
  page?: number;
}
export interface CatalogVideo {
  name: string;
  url: string;
  official: boolean;
}
export interface MovieAvailability {
  region: string;
  link: string | null;
  subscription: CatalogProvider[];
  rent: CatalogProvider[];
  buy: CatalogProvider[];
}
export interface CatalogGenre {
  id: number;
  name: string;
}
export interface CatalogLanguage {
  code: string;
  name: string;
}
export interface CatalogProvider {
  id: number;
  name: string;
  logoUrl: string | null;
}
export interface MovieCatalogAdapter {
  genres(signal: AbortSignal): Promise<CatalogGenre[]>;
  languages(signal: AbortSignal): Promise<CatalogLanguage[]>;
  popular(signal: AbortSignal): Promise<CatalogMovie[]>;
  search(query: string, signal: AbortSignal): Promise<CatalogMovie[]>;
  discover(genreId: number, signal: AbortSignal): Promise<CatalogMovie[]>;
  movie(id: number, signal: AbortSignal): Promise<CatalogMovie | null>;
  providers(region: string, signal: AbortSignal): Promise<CatalogProvider[]>;
  /** Optional capabilities keep existing onboarding adapters compatible. */
  recommendations?(
    preferences: DiscoveryPreferences,
    signal: AbortSignal,
  ): Promise<CatalogMovie[]>;
  videos?(id: number, signal: AbortSignal): Promise<CatalogVideo[]>;
  availability?(
    id: number,
    region: string,
    signal: AbortSignal,
  ): Promise<MovieAvailability>;
}
