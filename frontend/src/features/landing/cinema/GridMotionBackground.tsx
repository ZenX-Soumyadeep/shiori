import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { LandingArtwork } from "./artwork";
import { FALLBACK_ARTWORK } from "./artwork";
import "./grid-motion.css";

/*
 * Adapted from React Bits Grid Motion by David Haz.
 * Source: https://reactbits.dev/backgrounds/grid-motion
 * Copyright and licence notice: frontend/public/credits/reference-components.txt
 */

const ROWS = 6;
const ASPECT_RATIO = 1.33;
const GAP = 14;
const ANGLE = -12;
const MAX_ARTWORK = 24;
const ROW_SPEED = 7;
const ROW_PACE = [1, 0.86, 1.12, 0.94];

type ArtworkTile = { key: string; src: string };
type Layout = {
  planeWidth: number;
  planeHeight: number;
  tileWidth: number;
  tileHeight: number;
  step: number;
  perRow: number;
  period: number;
  copies: number;
  top: number;
  perspective: number;
};
const wrap = (value: number, total: number) => ((value % total) + total) % total;

function fallbackTile(index: number): ArtworkTile {
  const artwork = FALLBACK_ARTWORK[index % FALLBACK_ARTWORK.length] ?? FALLBACK_ARTWORK[0]!;
  return { key: artwork.key, src: artwork.backdropUrl || artwork.posterUrl };
}

async function decodeImage(src: string): Promise<void> {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  if (typeof image.decode === "function") {
    await image.decode();
    return;
  }
  if (image.complete && image.naturalWidth > 0) return;
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Artwork could not be loaded"));
  });
}

function imageTiles(items: readonly LandingArtwork[]): ArtworkTile[] {
  const source = items.length ? items : FALLBACK_ARTWORK;
  const seen = new Set<string>();
  return source.slice(0, MAX_ARTWORK).flatMap((item) => {
    const src = item.backdropUrl || item.posterUrl;
    if (!src || seen.has(src)) return [];
    seen.add(src);
    return [{ key: item.key, src }];
  });
}

export default function GridMotionBackground({
  items,
  suspended,
}: {
  items: readonly LandingArtwork[];
  suspended: boolean;
}) {
  const planeRef = useRef<HTMLDivElement>(null);
  const currentTilesRef = useRef<ArtworkTile[]>(FALLBACK_ARTWORK.map((_, index) => fallbackTile(index)));
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [tiles, setTiles] = useState<ArtworkTile[]>(currentTilesRef.current);
  const candidates = useMemo(() => imageTiles(items), [items]);
  const signature = candidates.map((item) => `${item.key}:${item.src}`).join("|");

  useEffect(() => {
    let active = true;
    const retained = currentTilesRef.current;
    void Promise.all(candidates.map(async (candidate, index) => {
      try {
        await decodeImage(candidate.src);
        return candidate;
      } catch {
        return retained[index] ?? fallbackTile(index);
      }
    })).then((next) => {
      if (!active || !next.length) return;
      currentTilesRef.current = next;
      setTiles(next);
    });
    return () => { active = false; };
    // The signature tracks only the poster identities and URLs, not animation state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const layout = useMemo<Layout | null>(() => {
    const { width, height } = size;
    if (!width || !height) return null;
    const turn = (ANGLE * Math.PI) / 180;
    const cos = Math.abs(Math.cos(turn));
    const sin = Math.abs(Math.sin(turn));
    const planeHeight = (width * sin + height * cos) * 1.12;
    const planeWidth = (width * cos + height * sin) * 1.12;
    const tileHeight = Math.max(16, (planeHeight - GAP * (ROWS - 1)) / ROWS);
    const tileWidth = tileHeight * ASPECT_RATIO;
    const step = tileWidth + GAP;
    const perRow = Math.ceil(planeWidth / step) + 1;
    const period = perRow * step;
    return {
      planeWidth,
      planeHeight,
      tileWidth,
      tileHeight,
      step,
      perRow,
      period,
      copies: Math.ceil(planeWidth / period) + 2,
      top: (planeHeight - ROWS * tileHeight - GAP * (ROWS - 1)) / 2,
      perspective: Math.max(width, height) * 1.5,
    };
  }, [size]);

  const rowTiles = useMemo(
    () => layout
      ? Array.from({ length: ROWS }, (_, row) =>
          Array.from({ length: layout.perRow }, (_, index) => tiles[(row * layout.perRow + index) % tiles.length] ?? fallbackTile(index)),
        )
      : [],
    [layout, tiles],
  );

  useEffect(() => {
    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setSize((current) => current.width === width && current.height === height ? current : { width, height });
    };
    window.addEventListener("resize", resize, { passive: true });
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    if (!layout || !planeRef.current) return;
    const rows = Array.from(planeRef.current.children) as HTMLElement[];
    const offsets = rows.map((_, index) => index * layout.step * 0.37);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      rows.forEach((row, index) => {
        const direction = index % 2 ? 1 : -1;
        if (!suspended && !reduced.matches && document.visibilityState === "visible") {
          offsets[index] = (offsets[index]! + ROW_SPEED * ROW_PACE[index % ROW_PACE.length]! * direction * delta) % layout.period;
        }
        const x = -layout.period + wrap(offsets[index]!, layout.period);
        row.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      });
      frame = window.requestAnimationFrame(tick);
    };
    rows.forEach((row, index) => {
      row.style.top = `${layout.top + index * (layout.tileHeight + GAP)}px`;
    });
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [layout, rowTiles, suspended]);

  const mask = "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 7%, black 20%, black 80%, transparent 93%)";
  const rootStyle = {
    "--gm-tile": "#141b22",
    "--gm-text": "#f4f5f7",
    "--gm-border": "rgba(255, 194, 71, 0.24)",
    "--gm-radius": "9px",
    "--gm-dim": 0.35,
    perspective: layout ? `${layout.perspective}px` : undefined,
    maskImage: mask,
    WebkitMaskImage: mask,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
  } as CSSProperties;

  return (
    <div className="grid-motion" style={rootStyle} aria-hidden="true">
      {layout && (
        <div
          ref={planeRef}
          className="grid-motion__plane"
          style={{
            width: layout.planeWidth,
            height: layout.planeHeight,
            transform: `translate(-50%, -50%) rotateX(0deg) rotateZ(${ANGLE}deg)`,
            "--gm-gap": `${GAP}px`,
            "--gm-tile-w": `${layout.tileWidth}px`,
            "--gm-tile-h": `${layout.tileHeight}px`,
          } as CSSProperties}
        >
          {rowTiles.map((sequence, rowIndex) => (
            <div key={rowIndex} className="grid-motion__row" style={{ top: layout.top + rowIndex * (layout.tileHeight + GAP) }}>
              {Array.from({ length: layout.copies * layout.perRow }, (_, index) => {
                const tile = sequence[index % layout.perRow] ?? fallbackTile(index);
                return (
                  <div key={index} className="grid-motion__tile">
                    <img src={tile.src} alt="" draggable={false} decoding="async" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      <div className="grid-motion__shade" />
    </div>
  );
}
