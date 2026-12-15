import type { LandingArtwork } from "./artwork";

export type DemoPair = readonly [LandingArtwork, LandingArtwork];

/** Each candidate retains its title and images from one catalogue record. */
export function selectDemoPair(items: readonly LandingArtwork[], offset = 0): DemoPair | null {
  const unique: LandingArtwork[] = [];
  const titles = new Set<string>();
  for (const item of items) {
    const title = item.title.trim().toLocaleLowerCase();
    if (!title || titles.has(title)) continue;
    titles.add(title);
    unique.push(item);
  }
  if (unique.length < 2) return null;
  const start = ((offset % unique.length) + unique.length) % unique.length;
  return [unique[start]!, unique[(start + 1) % unique.length]!];
}
