package com.shiori.onboarding;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MemberPreferencesService {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public MemberPreferencesService(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public MemberPreferencesSnapshot load(long userId) {
        return jdbc.query("""
                SELECT u.onboarding_complete, p.preferences::text AS preferences
                FROM users u LEFT JOIN member_preferences p ON p.user_id = u.id
                WHERE u.id = ? AND u.role = 'USER' AND u.status = 'ACTIVE'
                """, (row, index) -> snapshot(userId, row.getString("preferences"),
                        row.getBoolean("onboarding_complete")), userId)
                .stream().findFirst().orElseThrow(MemberPreferenceAccessException::new);
    }

    @Transactional
    public MemberPreferencesSnapshot saveDraft(long userId, MemberPreferences input) {
        return save(userId, input, false);
    }

    @Transactional
    public MemberPreferencesSnapshot complete(long userId, MemberPreferences input) {
        return save(userId, input, true);
    }

    private MemberPreferencesSnapshot save(long userId, MemberPreferences input, boolean complete) {
        // Both write paths lock the user first and recheck account state after any wait.
        boolean alreadyComplete = jdbc.queryForList("""
                SELECT onboarding_complete FROM users
                WHERE id = ? AND role = 'USER' AND status = 'ACTIVE'
                FOR NO KEY UPDATE
                """, Boolean.class, userId).stream().findFirst().orElseThrow(MemberPreferenceAccessException::new);
        if (alreadyComplete) {
            String stored = jdbc.queryForList(
                    "SELECT preferences::text FROM member_preferences WHERE user_id = ?",
                    String.class, userId).stream().findFirst().orElse(null);
            return snapshot(userId, stored, true);
        }

        MemberPreferences value = input.withCompletion(complete);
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
        return new MemberPreferencesSnapshot(Long.toString(userId), value);
    }

    private MemberPreferencesSnapshot snapshot(long userId, String json, boolean complete) {
        MemberPreferences preferences = json == null ? MemberPreferences.empty() : read(json);
        return new MemberPreferencesSnapshot(Long.toString(userId), preferences.withCompletion(complete));
    }

    private MemberPreferences read(String json) {
        try {
            return mapper.readValue(json, MemberPreferences.class);
        } catch (JacksonException exception) {
            throw new IllegalStateException("Stored member preferences are invalid", exception);
        }
    }
}
