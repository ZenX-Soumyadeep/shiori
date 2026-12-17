import { useEffect, useRef, useState } from "react";
import { getMovieCatalog } from "../../../services/movieCatalog/movieCatalog";
import {
  FALLBACK_ARTWORK,
  landingMovies,
  selectLandingArtwork,
  type LandingArtwork,
} from "./artwork";

const REFRESH_MS = 5 * 60_000;
const MAX_CACHE_AGE_MS = 24 * 60 * 60_000;
const CACHE_KEY = "shiori:landing-artwork:v1";
const MAX_ITEMS = FALLBACK_ARTWORK.length;

interface ArtworkState {
  items: readonly LandingArtwork[];
  loading: boolean;
  error: string | null;
  live: boolean;
}

function safeArtworkUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 512) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function readLastGood(): LandingArtwork[] {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (!stored || stored.length > 16_000) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return [];
    const cache = parsed as { savedAt?: unknown; items?: unknown };
    if (
      typeof cache.savedAt !== "number" || !Number.isFinite(cache.savedAt) ||
      cache.savedAt <= 0 ||
      Date.now() - cache.savedAt > MAX_CACHE_AGE_MS ||
      Date.now() < cache.savedAt ||
      !Array.isArray(cache.items) ||
      cache.items.length > MAX_ITEMS
    ) return [];
    const items: LandingArtwork[] = [];
    const ids = new Set<number>();
    const titles = new Set<string>();
    for (const raw of cache.items) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as Partial<LandingArtwork>;
      const title = typeof item.title === "string" ? item.title.trim() : "";
      const titleKey = title.normalize("NFKC").toLocaleLowerCase("en-US");
      if (
        !Number.isSafeInteger(item.id) || (item.id ?? 0) <= 0 ||
        !title || title.length > 200 || ids.has(item.id!) || titles.has(titleKey) ||
        !safeArtworkUrl(item.posterUrl) || !safeArtworkUrl(item.backdropUrl)
      ) continue;
      ids.add(item.id!);
      titles.add(titleKey);
      items.push({
        key: `movie:${item.id}`,
        id: item.id!,
        title,
        year: typeof item.year === "string" && /^\d{4}$/.test(item.year) ? item.year : "",
        posterUrl: item.posterUrl,
        backdropUrl: item.backdropUrl,
        mediaType: "movie",
        isFallback: false,
      });
    }
    return items;
  } catch {
    return [];
  }
}

function saveLastGood(items: readonly LandingArtwork[]) {
  try {
    const liveItems = items.filter((item) => !item.isFallback).slice(0, MAX_ITEMS);
    if (liveItems.length) {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        savedAt: Date.now(),
        items: liveItems,
      }));
    }
  } catch {
    // Storage can be disabled; in-memory art and local fallback still work.
  }
}

function decodeImage(url: string, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const image = new Image();
    let settled = false;
    let decoding = false;
    let timeoutId: number | null = null;
    const cleanup = () => {
      image.onload = null;
      image.onerror = null;
      signal.removeEventListener("abort", abort);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else resolve();
    };
    const abort = () => {
      image.src = "";
      finish(signal.reason ?? new DOMException("Artwork loading stopped", "AbortError"));
    };
    const onLoaded = () => {
      if (decoding) return;
      decoding = true;
      if (typeof image.decode !== "function") {
        finish();
        return;
      }
      void image.decode().then(() => finish(), finish);
    };
    image.onload = onLoaded;
    image.onerror = () => finish(new Error("Artwork image could not load"));
    signal.addEventListener("abort", abort, { once: true });
    timeoutId = window.setTimeout(() => {
      image.src = "";
      finish(new Error("Artwork image timed out"));
    }, 8_000);
    image.src = url;
    if (image.complete && image.naturalWidth > 0) onLoaded();
  });
}

async function decodedItems(
  candidates: readonly LandingArtwork[],
  previous: readonly LandingArtwork[],
  signal: AbortSignal,
): Promise<LandingArtwork[]> {
  const readiness = await Promise.all(candidates.map(async (candidate) => {
    if (candidate.isFallback) return true;
    try {
      await Promise.all(
        [...new Set([candidate.posterUrl, candidate.backdropUrl])]
          .map((url) => decodeImage(url, signal)),
      );
      return true;
    } catch {
      return false;
    }
  }));
  signal.throwIfAborted();
  const next: LandingArtwork[] = [];
  const titles = new Set<string>();
  const add = (item: LandingArtwork) => {
    const title = item.title.normalize("NFKC").trim().toLocaleLowerCase("en-US");
    if (next.some((current) => current.key === item.key) || titles.has(title)) return false;
    next.push(item);
    titles.add(title);
    return true;
  };
  for (let index = 0; index < candidates.length; index++) {
    const candidate = candidates[index];
    const oldItem = previous[index];
    if (candidate && readiness[index] && add(candidate)) continue;
    if (oldItem && add(oldItem)) continue;
    for (const old of previous) if (add(old)) break;
  }
  for (const fallback of FALLBACK_ARTWORK) {
    if (next.length >= MAX_ITEMS) break;
    add(fallback);
  }
  return next.slice(0, MAX_ITEMS);
}

function sameItems(a: readonly LandingArtwork[], b: readonly LandingArtwork[]) {
  return a.length === b.length && a.every((item, index) => {
    const other = b[index];
    return !!other &&
      item.key === other.key &&
      item.posterUrl === other.posterUrl &&
      item.backdropUrl === other.backdropUrl;
  });
}

/** Catalogue updates change image data, never the theatre component's identity. */
export default function useLandingArtwork({ suspended }: { suspended: boolean }): ArtworkState {
  const [state, setState] = useState<ArtworkState>(() => ({
    items: FALLBACK_ARTWORK,
    loading: true,
    error: null,
    live: false,
  }));
  const stateRef = useRef(state);
  const lastAttempt = useRef(0);
  stateRef.current = state;

  useEffect(() => {
    if (suspended) return;
    const controller = new AbortController();
    const { signal } = controller;
    let active = true;
    let running = false;

    const commit = (items: readonly LandingArtwork[], error: string | null = null) => {
      if (!active || signal.aborted) return;
      const live = items.some((item) => !item.isFallback);
      const next = { items, loading: false, error, live };
      stateRef.current = next;
      setState(next);
    };

    const refresh = async () => {
      if (running || !active || signal.aborted || document.hidden) return;
      const now = Date.now();
      if (lastAttempt.current && now - lastAttempt.current < REFRESH_MS) return;
      lastAttempt.current = now;
      running = true;
      setState((current) => ({ ...current, loading: true, error: null }));
      try {
        if (!stateRef.current.live) {
          const cached = readLastGood();
          if (cached.length) {
            const prepared = await decodedItems(
              selectLandingArtwork(cached, 0), stateRef.current.items, signal,
            );
            if (prepared.some((item) => !item.isFallback)) commit(prepared);
          }
        }
        const catalog = getMovieCatalog();
        if (!catalog) throw new Error("The movie catalogue is unavailable.");
        const movies = landingMovies(await catalog.popular(signal));
        signal.throwIfAborted();
        if (!movies.length) throw new Error("The movie catalogue has no usable artwork.");
        const selected = selectLandingArtwork(
          movies, Math.floor(Date.now() / REFRESH_MS), MAX_ITEMS,
        );
        const prepared = await decodedItems(selected, stateRef.current.items, signal);
        if (!prepared.some((item) => !item.isFallback))
          throw new Error("The movie artwork could not be loaded.");
        saveLastGood(prepared);
        if (sameItems(prepared, stateRef.current.items)) commit(stateRef.current.items);
        else commit(prepared);
      } catch (error) {
        if (active && !signal.aborted) {
          commit(
            stateRef.current.items,
            error instanceof Error && error.message
              ? error.message
              : "Movie artwork is temporarily unavailable.",
          );
        }
      } finally {
        running = false;
      }
    };

    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      if (running) lastAttempt.current = 0;
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [suspended]);

  return state;
}
