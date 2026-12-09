/** Reference spring coefficients retained; independently authored state/gesture handling. */
export interface LensState {
  x: number;
  vx: number;
  targetX: number;
  lift: number;
  vLift: number;
  targetLift: number;
  dragging: boolean;
  reduced: boolean;
}
export const newLensState = (): LensState => ({
  x: 0,
  vx: 0,
  targetX: 0,
  lift: 0,
  vLift: 0,
  targetLift: 0,
  dragging: false,
  reduced: false,
});
export function advanceLens(p: LensState, delta: number) {
  const dt = Math.min(0.032, Math.max(0.001, delta));
  if (p.reduced) {
    p.x = p.targetX;
    p.vx = 0;
    p.lift = p.vLift = 0;
    return true;
  }
  p.vx +=
    ((p.targetX - p.x) * (p.dragging ? 540 : 280) -
      p.vx * (p.dragging ? 31 : 20.5)) *
    dt;
  p.x += p.vx * dt;
  const rising = p.targetLift > p.lift;
  p.vLift +=
    ((p.targetLift - p.lift) * (rising ? 420 : 280) -
      p.vLift * (rising ? 23 : 22)) *
    dt;
  p.lift = Math.max(0, p.lift + p.vLift * dt);
  const settled =
    !p.dragging &&
    Math.abs(p.targetX - p.x) < 0.06 &&
    Math.abs(p.vx) < 0.35 &&
    Math.abs(p.targetLift - p.lift) < 0.002 &&
    Math.abs(p.vLift) < 0.015;
  if (settled) {
    p.x = p.targetX;
    p.vx = 0;
    p.lift = p.targetLift;
    p.vLift = 0;
  }
  return settled;
}
export function rubberBand(value: number, min: number, max: number) {
  return value < min
    ? min - 14 * (1 - Math.exp(-(min - value) / 42))
    : value > max
      ? max + 14 * (1 - Math.exp(-(value - max) / 42))
      : value;
}
export const tabCenter = (i: number, slot: number) => 5 + (i + 0.5) * slot;
export const nearestTab = (x: number, slot: number, count: number) =>
  Math.max(
    0,
    Math.min(count - 1, Math.round((x - 5) / Math.max(1, slot) - 0.5)),
  );
export function releaseIndex(
  p: LensState,
  slot: number,
  count: number,
  dragged: boolean,
) {
  return nearestTab(p.targetX + (dragged ? p.vx * 0.03 : 0), slot, count);
}
export function lensGeometry(p: LensState, slot: number, height: number) {
  const lift = p.reduced ? 0 : Math.max(0, Math.min(1.18, p.lift)),
    visual = Math.min(1, lift);
  const velocity = p.reduced ? 0 : Math.min(1, Math.abs(p.vx) / 1150);
  const width = (slot + 24 * lift) * (1 + velocity * 0.28 * visual);
  const h = Math.max(
    height - 8,
    (height - 8 + 26 * lift) * (1 - velocity * 0.14 * visual),
  );
  return {
    width,
    height: h,
    x: p.x - width / 2,
    y: (height - h) / 2,
    magnification: p.reduced ? 1 : 1 + 0.16 * visual,
    visual,
  };
}
export function acceptsPointer(e: {
  isPrimary: boolean;
  button: number;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}) {
  return (
    e.isPrimary &&
    e.button === 0 &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    !e.altKey
  );
}
