package com.shiori.onboarding;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** The validated, versioned preference document used by the member onboarding UI. */
public record MemberPreferences(
        @Min(1) @Max(1) int version,
        @NotNull @Size(max = 200) List<@NotNull @Positive Integer> genreIds,
        @NotNull @Size(max = 200) List<@NotBlank @Pattern(regexp = "[a-z]{2,3}") String> languageCodes,
        @NotNull @Size(max = 200) List<@NotNull MoodId> moodIds,
        @NotNull @Size(max = 200) List<@NotNull @Positive Integer> favouriteMovieIds,
        @NotNull RuntimePreference runtime,
        @NotNull @Size(max = 4) List<@NotNull ViewingCompany> company,
        @NotNull @Size(max = 200) List<@NotNull @Positive Integer> providerIds,
        @NotBlank @Pattern(regexp = "[A-Z]{2}") String region,
        @NotNull @Valid Progress progress,
        boolean onboardingComplete
) {
    public enum MoodId { wonder, adrenaline, comfort, intrigue, laughter, reflection }
    public enum RuntimePreference { any, @JsonProperty("short") shortDuration, feature, epic }
    public enum ViewingCompany { solo, friends, family, partner }
    public enum Stage { opening, genres, taste, habits, reveal }
    public record Progress(@NotNull Stage stage) { }

    public static MemberPreferences empty() {
        return new MemberPreferences(1, List.of(), List.of(), List.of(), List.of(),
                RuntimePreference.any, List.of(), List.of(), "IN",
                new Progress(Stage.opening), false);
    }

    public MemberPreferences withCompletion(boolean complete) {
        return new MemberPreferences(version, genreIds, languageCodes, moodIds,
                favouriteMovieIds, runtime, company, providerIds, region,
                new Progress(complete ? Stage.reveal : progress.stage()), complete);
    }
}
