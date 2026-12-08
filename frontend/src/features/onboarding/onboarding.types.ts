export const STAGES = [
  "opening",
  "genres",
  "taste",
  "habits",
  "reveal",
] as const;
export type OnboardingStage = (typeof STAGES)[number];
export type MoodId =
  "wonder" | "adrenaline" | "comfort" | "intrigue" | "laughter" | "reflection";
export type RuntimePreference = "any" | "short" | "feature" | "epic";
export type ViewingCompany = "solo" | "friends" | "family" | "partner";

export interface OnboardingPreferences {
  version: 1;
  genreIds: number[];
  languageCodes: string[];
  moodIds: MoodId[];
  favouriteMovieIds: number[];
  runtime: RuntimePreference;
  company: ViewingCompany[];
  providerIds: number[];
  region: string;
  progress: { stage: OnboardingStage };
  onboardingComplete: boolean;
}

/** Internal integration boundary only, not a guessed Spring HTTP contract. */
export interface PreferenceSnapshot {
  userId: string;
  preferences: OnboardingPreferences;
}
export interface OnboardingPreferenceAdapter {
  /** Backend must own identity, ordered durable acknowledgement and monotonic completion.
   * Mutations settle only after their result is known; draft saves cannot undo completion.
   * Client serialization does not replace server revision/idempotency protection. */
  load(userId: string, signal: AbortSignal): Promise<PreferenceSnapshot | null>;
  saveDraft(
    userId: string,
    draft: OnboardingPreferences,
    signal: AbortSignal,
  ): Promise<PreferenceSnapshot>;
  complete(
    userId: string,
    draft: OnboardingPreferences,
    signal: AbortSignal,
  ): Promise<PreferenceSnapshot>;
}
