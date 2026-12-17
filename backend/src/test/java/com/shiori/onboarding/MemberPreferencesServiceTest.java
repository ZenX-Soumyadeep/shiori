package com.shiori.onboarding;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

class MemberPreferencesServiceTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final MemberPreferencesService service = new MemberPreferencesService(jdbc, new ObjectMapper());

    @Test
    void completionPersistsPreferenceDocumentAndMarksDatabaseAccountComplete() {
        when(jdbc.queryForList(contains("FOR NO KEY UPDATE"), eq(Boolean.class), eq(73L)))
                .thenReturn(List.of(false));
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1, 1);

        var result = service.complete(73L, MemberPreferences.empty());

        assertEquals("73", result.userId());
        assertTrue(result.preferences().onboardingComplete());
        assertEquals(MemberPreferences.Stage.reveal, result.preferences().progress().stage());
        var ordered = inOrder(jdbc);
        ordered.verify(jdbc).queryForList(contains("FOR NO KEY UPDATE"), eq(Boolean.class), eq(73L));
        ordered.verify(jdbc).update(contains("INSERT INTO member_preferences"), any(Object[].class));
        ordered.verify(jdbc).update(contains("UPDATE users SET onboarding_complete = TRUE"), any(Object[].class));
        verify(jdbc, times(2)).update(anyString(), any(Object[].class));
    }

    @Test
    void draftNeverMarksAnIncompleteMemberComplete() {
        when(jdbc.queryForList(contains("FOR NO KEY UPDATE"), eq(Boolean.class), eq(74L)))
                .thenReturn(List.of(false));
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1);

        var result = service.saveDraft(74L, MemberPreferences.empty().withCompletion(true));

        assertFalse(result.preferences().onboardingComplete());
        verify(jdbc, times(1)).update(anyString(), any(Object[].class));
    }

    @Test
    void nonMemberAccountCannotLoadPreferences() {
        assertThrows(MemberPreferenceAccessException.class, () -> service.load(99L));
        verify(jdbc, never()).update(anyString(), any(Object[].class));
    }

    @Test
    void frontendShortRuntimeValueRoundTripsWithoutRenamingTheContract() throws Exception {
        MemberPreferences source = new MemberPreferences(1, java.util.List.of(), java.util.List.of(),
                java.util.List.of(), java.util.List.of(), MemberPreferences.RuntimePreference.shortDuration,
                java.util.List.of(), java.util.List.of(), "IN",
                new MemberPreferences.Progress(MemberPreferences.Stage.habits), false);
        String json = new ObjectMapper().writeValueAsString(source);
        assertTrue(json.contains("\"runtime\":\"short\""));
        assertEquals(source, new ObjectMapper().readValue(json, MemberPreferences.class));
    }
}
