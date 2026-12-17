import { describe, expect, test } from "bun:test";
import {
  PROJECTION,
  THEATRE_ASPECT,
  THEATRE_STORY,
  calculateTheatreFrame,
  canUseLandingHero,
  theatreStoryIndex,
} from "../src/features/landing/theatre/theatre.model";

const desktop = { width: 1440, height: 900, entryHeight: 2115 };

function at(progress: number, reducedMotion = false, viewport = desktop) {
  return calculateTheatreFrame({
    entryTop: -progress * (viewport.entryHeight - viewport.height),
    entryHeight: viewport.entryHeight,
    width: viewport.width,
    height: viewport.height,
    reducedMotion,
  });
}

describe("theatre scroll geometry", () => {
  test("uses the supplied image ratio and projection rectangle", () => {
    expect(THEATRE_ASPECT).toBe(1672 / 941);
    expect(PROJECTION).toEqual({ left: 0.218, top: 0.171, width: 0.564, height: 0.43 });
    const frame = at(0);
    expect(frame.baseWidth / frame.baseHeight).toBeCloseTo(THEATRE_ASPECT, 10);
  });

  test("reveals only inside the V4 progress window and enables at its exact boundary", () => {
    expect(at(0.479).revealProgress).toBe(0);
    expect(at(0.48).revealProgress).toBe(0);
    expect(at(0.73).revealProgress).toBeCloseTo(0.5, 10);
    expect(at(0.98).revealProgress).toBe(1);
    expect(at(0.98).ready).toBe(true);
    expect(at(0.97).ready).toBe(false);
    expect(at(0.97).clipPath).not.toBe("inset(0)");
  });

  test("scale is monotonic forward and reverse movement recomputes the same frame", () => {
    const samples = [0, 0.2, 0.48, 0.6, 0.8, 0.98, 1].map((value) => at(value));
    for (let index = 1; index < samples.length; index += 1) {
      expect(samples[index]!.scale).toBeGreaterThanOrEqual(samples[index - 1]!.scale);
    }
    expect(at(0.6)).toEqual(at(0.6));
    expect(at(0.2).scale).toBeLessThan(at(0.6).scale);
  });

  test("recalculates the portrait image and viewport-space mask after resize", () => {
    const portrait = at(0.5, false, {
      width: 390,
      height: 844,
      entryHeight: 1899,
    });
    expect(portrait.baseWidth).toBe(390);
    expect(portrait.baseHeight).toBeCloseTo(390 / THEATRE_ASPECT, 10);
    expect(portrait.clipPath).toContain("px");
  });

  test("reduced motion keeps the exact V4 threshold and avoids translated landing content", () => {
    expect(at(0.79, true).scale).toBe(1);
    expect(at(0.79, true).ready).toBe(false);
    const complete = at(0.8, true);
    expect(complete.ready).toBe(true);
    expect(complete.heroTransform).toContain("0px");
    expect(complete.copyTransform).toBe("none");
    expect(complete.galleryTransform).toBe("none");
  });

  test("interaction is gated until full reveal and only runs while the entrance is visible", () => {
    expect(canUseLandingHero(0.998, true)).toBe(false);
    expect(canUseLandingHero(1, false)).toBe(false);
    expect(canUseLandingHero(1, true)).toBe(true);
  });
});

describe("theatre story scroll bands", () => {
  test("selects all six supplied problem and solution statements in order", () => {
    expect(THEATRE_STORY).toHaveLength(6);
    const storyHeight = 2600;
    const viewportHeight = 1000;
    const distance = storyHeight - viewportHeight;
    expect(theatreStoryIndex(0, storyHeight, viewportHeight)).toBe(0);
    for (let index = 0; index < 6; index += 1) {
      const progress = (index + 0.1) / 6;
      expect(theatreStoryIndex(-progress * distance, storyHeight, viewportHeight)).toBe(index);
    }
    expect(theatreStoryIndex(-distance, storyHeight, viewportHeight)).toBe(5);
  });
});
