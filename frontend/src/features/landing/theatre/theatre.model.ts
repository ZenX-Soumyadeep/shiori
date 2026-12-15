export const THEATRE_ASPECT = 1672 / 941;
export const PROJECTION = { left: 0.218, top: 0.171, width: 0.564, height: 0.43 };
export const THEATRE_STORY = [
  {
    label: "THE PROBLEM · 01",
    title: ["Too many choices.", "No decision."],
    description: "Another group chat. Another hour of searching. Still nothing selected.",
  },
  {
    label: "THE PROBLEM · 02",
    title: ["Different tastes.", "The same debate."],
    description: "Everyone has a favourite. Finding common ground is the hard part.",
  },
  {
    label: "THE PROBLEM · 03",
    title: ["Movie night.", "Lost in the chat."],
    description: "The planning becomes harder than watching the movie.",
  },
  {
    label: "THE SOLUTION · 01",
    title: ["Discover.", "Find common ground."],
    description: "Personal preferences and AI Fusion help build a more relevant shortlist.",
  },
  {
    label: "THE SOLUTION · 02",
    title: ["Everyone votes.", "Everyone counts."],
    description: "Private choices, Priority Picks and Vote Lock make every voice matter.",
  },
  {
    label: "THE SOLUTION · 03",
    title: ["One shared decision.", "One great night."],
    description: "Decision Conclusion and Final Cut help the group reach its next movie.",
  },
] as const;

export interface TheatreFrameInput {
  entryTop: number;
  entryHeight: number;
  width: number;
  height: number;
  reducedMotion: boolean;
}

export interface TheatreFrame {
  progress: number;
  revealProgress: number;
  ready: boolean;
  baseWidth: number;
  baseHeight: number;
  scale: number;
  shift: number;
  clipPath: string;
  roomTransform: string;
  projectionTransform: string;
  heroTransform: string;
  copyTransform: string;
  galleryTransform: string;
  introOpacity: number;
  introVisible: boolean;
  dustVisible: boolean;
  progressWidth: string;
}

export const clamp = (value: number, lower = 0, upper = 1) =>
  Math.min(upper, Math.max(lower, value));

export const smooth = (lower: number, upper: number, value: number) => {
  const amount = clamp((value - lower) / (upper - lower));
  return amount * amount * (3 - 2 * amount);
};

export function calculateTheatreFrame({
  entryTop,
  entryHeight,
  width,
  height,
  reducedMotion,
}: TheatreFrameInput): TheatreFrame {
  const viewportWidth = Math.max(1, width);
  const viewportHeight = Math.max(1, height);
  const progress = clamp(
    -entryTop / Math.max(1, entryHeight - viewportHeight),
  );
  const portrait = viewportWidth / viewportHeight < 1.05;
  const baseWidth = portrait
    ? viewportWidth
    : Math.max(viewportWidth, viewportHeight * THEATRE_ASPECT);
  const baseHeight = baseWidth / THEATRE_ASPECT;
  const maxScale =
    Math.max(
      viewportWidth / (baseWidth * PROJECTION.width),
      viewportHeight / (baseHeight * PROJECTION.height),
    ) * 1.045;
  const travel = 0.22 * progress + 0.78 * smooth(0, 1, progress);
  const scale = reducedMotion
    ? progress < 0.8
      ? 1
      : maxScale
    : 1 + (maxScale - 1) * travel;
  const shift = (0.5 - 0.386) * baseHeight * travel;
  const screenX = viewportWidth / 2;
  const screenY =
    (viewportHeight - baseHeight) / 2 + baseHeight * 0.386 + shift;
  const screenWidth = baseWidth * PROJECTION.width * scale;
  const screenHeight = baseHeight * PROJECTION.height * scale;
  const left = clamp(screenX - screenWidth / 2, 0, viewportWidth);
  const right = clamp(screenX + screenWidth / 2, 0, viewportWidth);
  const top = clamp(screenY - screenHeight / 2, 0, viewportHeight);
  const bottom = clamp(screenY + screenHeight / 2, 0, viewportHeight);
  const revealProgress = reducedMotion
    ? progress >= 0.8
      ? 1
      : 0
    : smooth(0.48, 0.98, progress);
  const revealTop = bottom * (1 - revealProgress) + top * revealProgress;
  const clipPath =
    revealProgress >= 0.999
      ? "inset(0)"
      : `inset(${revealTop}px ${viewportWidth - right}px ${viewportHeight - bottom}px ${left}px)`;

  return {
    progress,
    revealProgress,
    ready: revealProgress >= 0.999,
    baseWidth,
    baseHeight,
    scale,
    shift,
    clipPath,
    roomTransform: `translate3d(-50%, -50%, 0) translate3d(0, ${shift}px, 0) scale(${scale})`,
    projectionTransform: `translate3d(0, ${-revealProgress * 110}%, 0)`,
    heroTransform: `translate3d(0, ${reducedMotion ? 0 : revealTop}px, 0)`,
    copyTransform: reducedMotion
      ? "none"
      : `translate3d(0, ${(1 - revealProgress) * 24}px, 0)`,
    galleryTransform: reducedMotion
      ? "none"
      : `translate3d(${(1 - revealProgress) * 30}px, ${(1 - revealProgress) * 48}px, 0) rotateY(${(1 - revealProgress) * -8}deg)`,
    introOpacity: 1 - smooth(0, 0.16, progress),
    introVisible: progress <= 0.18,
    dustVisible: progress <= 0.8,
    progressWidth: `${progress * 100}%`,
  };
}

export function theatreStoryIndex(
  storyTop: number,
  storyHeight: number,
  viewportHeight: number,
) {
  const progress = clamp(
    -storyTop / Math.max(1, storyHeight - viewportHeight),
  );
  return Math.min(THEATRE_STORY.length - 1, Math.floor(progress * THEATRE_STORY.length));
}

export function canUseLandingHero(revealProgress: number, entryVisible: boolean) {
  return revealProgress >= 0.999 && entryVisible;
}
