
package com.shiori.user;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

class MemberTermsServiceTest {

    private JdbcTemplate jdbcTemplate;
    private MemberTermsService service;

    @BeforeEach
    void setup() {
        jdbcTemplate = mock(JdbcTemplate.class);

        service = new MemberTermsService(
                jdbcTemplate,
                "test-version-1"
        );
    }

    @Test
    void acceptsCurrentTermsVersion() {
        assertDoesNotThrow(
                () -> service.requireCurrentVersion(
                        "test-version-1"
                )
        );
    }

    @Test
    void configuredPublishedTermsDoNotRequireDevelopmentFixture() {
        var published = new MemberTermsService(
                jdbcTemplate, "approved-2026-12", true, false,
                "Approved terms document supplied by production configuration.");

        assertDoesNotThrow(() -> published.requireCurrentVersion("approved-2026-12"));
        assertEquals(false, published.currentTerms().developmentOnly());
        assertEquals("Approved terms document supplied by production configuration.",
                published.currentTerms().content());
    }

    @Test
    void productionTermsFailClosedWithoutDocumentContent() {
        var incomplete = new MemberTermsService(
                jdbcTemplate, "approved-2026-12", true, false, "  ");

        assertThrows(IllegalStateException.class, incomplete::currentTerms);
        assertThrows(IllegalStateException.class,
                () -> incomplete.requireCurrentVersion("approved-2026-12"));
    }

    @Test
    void rejectsOutdatedTermsVersion() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.recordAcceptance(
                        42L,
                        "old-version"
                )
        );

        verifyNoInteractions(jdbcTemplate);
    }

    @Test
    void rejectsMissingAcceptance() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.recordAcceptance(42L, null)
        );

        verifyNoInteractions(jdbcTemplate);
    }

    @Test
    void rejectsUnconfiguredTerms() {
        var unconfigured = new MemberTermsService(
                jdbcTemplate,
                ""
        );

        assertThrows(
                IllegalStateException.class,
                () -> unconfigured.recordAcceptance(
                        42L,
                        "test-version-1"
                )
        );

        verifyNoInteractions(jdbcTemplate);
    }

    @Test
    void rejectsInvalidUserIdentity() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.recordAcceptance(
                        -1L,
                        "test-version-1"
                )
        );

        verifyNoInteractions(jdbcTemplate);
    }

    @Test
    void recordsAcceptanceUsingBoundParameters() {
        service.recordAcceptance(
                42L,
                "test-version-1"
        );

        verify(jdbcTemplate).update(
                contains("ON CONFLICT"),
                eq(42L),
                eq("test-version-1")
        );
    }
}
