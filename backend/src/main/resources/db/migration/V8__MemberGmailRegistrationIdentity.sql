-- One mailbox reservation per personal Gmail address, including occupied legacy aliases.
-- Stored contacts, login identifiers and account ownership stay on their existing user rows.
CREATE FUNCTION member_gmail_mailbox(address text)
RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$
    SELECT CASE WHEN right(normalized, length('@gmail.com')) = '@gmail.com'
        THEN replace(split_part(left(normalized, -length('@gmail.com')), '+', 1), '.', '') || '@gmail.com'
        END
    FROM (SELECT lower(btrim(address) COLLATE "C") AS normalized) AS contact;
$$;

CREATE TABLE member_gmail_registration_claims (
    mailbox text COLLATE "C" PRIMARY KEY
);

CREATE FUNCTION reserve_member_gmail_mailbox()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    claimed_mailbox text := member_gmail_mailbox(NEW.email);
BEGIN
    IF claimed_mailbox IS NULL THEN
        RETURN NEW;
    END IF;
    IF TG_OP = 'UPDATE' THEN
        IF claimed_mailbox = member_gmail_mailbox(OLD.email) THEN
            RETURN NEW;
        END IF;
    END IF;

    INSERT INTO member_gmail_registration_claims (mailbox) VALUES (claimed_mailbox)
    ON CONFLICT DO NOTHING;
    IF NOT FOUND THEN
        RAISE unique_violation USING
            MESSAGE = 'A Gmail registration identity is already reserved',
            CONSTRAINT = 'member_gmail_registration_claims_pkey';
    END IF;
    RETURN NEW;
END;
$$;

-- CREATE TRIGGER takes a write-conflicting lock on users that Flyway holds until commit.
-- Backfill after acquiring it so a concurrent insertion cannot escape the snapshot.
CREATE TRIGGER users_reserve_gmail_mailbox
    AFTER INSERT OR UPDATE OF email ON users
    FOR EACH ROW EXECUTE FUNCTION reserve_member_gmail_mailbox();

INSERT INTO member_gmail_registration_claims (mailbox)
SELECT DISTINCT mailbox
FROM (SELECT member_gmail_mailbox(email) AS mailbox FROM users) AS existing
WHERE mailbox IS NOT NULL;
