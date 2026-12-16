-- Store member-selected preferences separately from the stable account row.
-- Completion remains authoritative on users.onboarding_complete.
CREATE TABLE member_preferences (
    user_id BIGINT PRIMARY KEY,
    preferences JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT member_preferences_user_fk
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT member_preferences_object
        CHECK (jsonb_typeof(preferences) = 'object')
);
