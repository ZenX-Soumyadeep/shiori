package com.shiori.onboarding;

import com.shiori.security.MemberPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;

@RestController
@RequestMapping("/api/onboarding/preferences")
public class MemberPreferencesController {
    private final MemberPreferencesService service;
    public MemberPreferencesController(MemberPreferencesService service) { this.service = service; }

    @GetMapping
    public MemberPreferencesSnapshot load(Authentication authentication) {
        return service.load(memberId(authentication));
    }

    @PutMapping
    public MemberPreferencesSnapshot saveDraft(
            Authentication authentication, @Valid @RequestBody MemberPreferences preferences) {
        return service.saveDraft(memberId(authentication), preferences);
    }

    @PostMapping("/complete")
    @ResponseStatus(HttpStatus.OK)
    public MemberPreferencesSnapshot complete(
            Authentication authentication, @Valid @RequestBody MemberPreferences preferences) {
        return service.complete(memberId(authentication), preferences);
    }

    private long memberId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof MemberPrincipal principal))
            throw new MemberPreferenceAccessException();
        return principal.userId();
    }
}
