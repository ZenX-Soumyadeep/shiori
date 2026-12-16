package com.shiori.onboarding;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import tools.jackson.databind.ObjectMapper;
import com.shiori.user.User;
import com.shiori.user.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.util.ReflectionTestUtils;

class MemberPreferencesServiceTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final UserRepository users = mock(UserRepository.class);
    private final MemberPreferencesService service =
            new MemberPreferencesService(jdbc, users, new ObjectMapper());

    @Test
    void completionPersistsPreferenceDocumentAndMarksDatabaseAccountComplete() {
        User member = User.newMember("Test Member", "test@example.test", "bcrypt-hash");
        ReflectionTestUtils.setField(member, "id", 73L);
        when(users.findById(73L)).thenReturn(Optional.of(member));
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1, 1);

        var result = service.complete(73L, MemberPreferences.empty());

        assertEquals("73", result.userId());
        assertTrue(result.preferences().onboardingComplete());
        assertEquals(MemberPreferences.Stage.reveal, result.preferences().progress().stage());
        ArgumentCaptor<String> sql = ArgumentCaptor.forClass(String.class);
        verify(jdbc, times(2)).update(sql.capture(), any(Object[].class));
        assertTrue(sql.getAllValues().get(0).contains("INSERT INTO member_preferences"));
        assertTrue(sql.getAllValues().get(1).contains("UPDATE users SET onboarding_complete = TRUE"));
    }

    @Test
    void draftNeverMarksAnIncompleteMemberComplete() {
        User member = User.newMember("Test Member", "test@example.test", "bcrypt-hash");
        ReflectionTestUtils.setField(member, "id", 74L);
        when(users.findById(74L)).thenReturn(Optional.of(member));
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1);

        var result = service.saveDraft(74L, MemberPreferences.empty().withCompletion(true));

        assertFalse(result.preferences().onboardingComplete());
        verify(jdbc, times(1)).update(anyString(), any(Object[].class));
    }

    @Test
    void nonMemberAccountCannotLoadPreferences() {
        assertThrows(MemberPreferenceAccessException.class, () -> service.load(99L));
        verifyNoInteractions(jdbc);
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
