package com.shiori.onboarding;

import java.util.List;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import com.shiori.user.AccountStatus;
import com.shiori.user.Role;
import com.shiori.user.User;
import com.shiori.user.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MemberPreferencesService {
    private final JdbcTemplate jdbc;
    private final UserRepository users;
    private final ObjectMapper mapper;

    public MemberPreferencesService(JdbcTemplate jdbc, UserRepository users, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public MemberPreferencesSnapshot load(long userId) {
        User user = activeMember(userId);
        List<String> rows = jdbc.queryForList(
                "SELECT preferences::text FROM member_preferences WHERE user_id = ?",
                String.class, userId);
        MemberPreferences preferences = rows.isEmpty() ? MemberPreferences.empty() : read(rows.getFirst());
        return new MemberPreferencesSnapshot(Long.toString(userId),
                preferences.withCompletion(user.isOnboardingComplete()));
    }

    @Transactional
    public MemberPreferencesSnapshot saveDraft(long userId, MemberPreferences input) {
        return save(userId, input.withCompletion(false), false);
    }

    @Transactional
    public MemberPreferencesSnapshot complete(long userId, MemberPreferences input) {
        return save(userId, input.withCompletion(true), true);
    }

    private MemberPreferencesSnapshot save(long userId, MemberPreferences value, boolean complete) {
        User user = activeMember(userId);
        String json;
        try {
            json = mapper.writeValueAsString(value);
        } catch (JacksonException exception) {
            throw new IllegalStateException("Validated preferences could not be encoded", exception);
        }
        jdbc.update("""
                INSERT INTO member_preferences(user_id, preferences, updated_at)
                VALUES (?, CAST(? AS jsonb), CURRENT_TIMESTAMP)
                ON CONFLICT (user_id) DO UPDATE
                SET preferences = EXCLUDED.preferences, updated_at = CURRENT_TIMESTAMP
                """, userId, json);
        if (complete) {
            int updated = jdbc.update("""
                    UPDATE users SET onboarding_complete = TRUE
                    WHERE id = ? AND role = 'USER' AND status = 'ACTIVE'
                    """, userId);
            if (updated != 1) throw new MemberPreferenceAccessException();
        }
        boolean completed = complete || user.isOnboardingComplete();
        return new MemberPreferencesSnapshot(Long.toString(userId), value.withCompletion(completed));
    }

    private User activeMember(long userId) {
        return users.findById(userId)
                .filter(user -> user.getRole() == Role.USER && user.getStatus() == AccountStatus.ACTIVE)
                .orElseThrow(MemberPreferenceAccessException::new);
    }

    private MemberPreferences read(String json) {
        try {
            return mapper.readValue(json, MemberPreferences.class);
        } catch (JacksonException exception) {
            throw new IllegalStateException("Stored member preferences are invalid", exception);
        }
    }
}
