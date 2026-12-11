package com.shiori.sentinel;

import java.time.Clock;
import java.util.HashMap;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.context.NullSecurityContextRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
@EnableMethodSecurity
public class SentinelConfiguration {
    @Bean @ConditionalOnMissingBean(Clock.class) public Clock sentinelClock() { return Clock.systemUTC(); }
    @Bean public SentinelCrypto sentinelCrypto(@Value("${shiori.sentinel.totp-key:}") String key,
            @Value("${shiori.sentinel.key-version:v1}") String version,
            @Value("${shiori.sentinel.previous-totp-key:}") String previous,
            @Value("${shiori.sentinel.previous-key-version:}") String previousVersion) {
        var keys = new HashMap<String,byte[]>();
        try {
            if(!key.isBlank()) keys.put(version,Base64.getDecoder().decode(key));
            if(!previous.isBlank()) {
                if(previousVersion.isBlank() || previousVersion.equals(version)) throw new IllegalArgumentException();
                keys.put(previousVersion,Base64.getDecoder().decode(previous));
            }
        } catch(IllegalArgumentException e) { throw new IllegalStateException("Invalid SENTINEL encryption configuration"); }
        return new SentinelCrypto(keys,version);
    }
    @Bean public SentinelStore sentinelStore(JdbcTemplate jdbc,PlatformTransactionManager manager) { return new SentinelStore(jdbc,new TransactionTemplate(manager)); }
    @Bean public SentinelService sentinelService(SentinelStore store,SentinelCrypto crypto,Clock clock,
            @Value("${shiori.sentinel.enabled:false}") boolean enabled,
            @Value("${shiori.sentinel.idle-seconds:900}") long idle,
            @Value("${shiori.sentinel.absolute-seconds:28800}") long absolute) {
        return new SentinelService(store,crypto,new SentinelIdentity(),new BCryptPasswordEncoder(12),clock,enabled,idle,absolute);
    }
    @Bean @Order(1) @ConditionalOnWebApplication
    public SecurityFilterChain sentinelChain(HttpSecurity http,SentinelService service) throws Exception {
        HttpSessionCsrfTokenRepository csrf = new HttpSessionCsrfTokenRepository();
        csrf.setHeaderName("X-SENTINEL-CSRF"); csrf.setSessionAttributeName("SENTINEL_CSRF");
        http.securityMatcher("/api/admin/**")
            .securityContext(context -> context.securityContextRepository(new NullSecurityContextRepository()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .requestCache(cache -> cache.disable())
            .csrf(config -> config.csrfTokenRepository(csrf).csrfTokenRequestHandler(new XorCsrfTokenRequestAttributeHandler()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/admin/auth/csrf").permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.POST,"/api/admin/auth/login","/api/admin/auth/mfa/verify","/api/admin/auth/mfa/cancel","/api/admin/auth/logout","/api/admin/auth/enrollment/start","/api/admin/auth/enrollment/verify","/api/admin/auth/recovery").permitAll()
                .requestMatchers("/api/admin/identities","/api/admin/identities/status","/api/admin/identities/invitation","/api/admin/security/audit").hasAuthority("SENTINEL_SUPER_ADMIN")
                .requestMatchers("/api/admin/control-room","/api/admin/auth/session","/api/admin/auth/reauthenticate","/api/admin/auth/recovery-codes","/api/admin/auth/password").hasAnyAuthority("SENTINEL_SUPER_ADMIN","SENTINEL_MODERATOR")
                .anyRequest().denyAll())
            .addFilterBefore(new SentinelSessionFilter(service),AnonymousAuthenticationFilter.class)
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((req,res,e) -> SentinelSessionFilter.error(res,401,"UNAUTHENTICATED"))
                .accessDeniedHandler((req,res,e) -> {
                    try {
                        var authentication=org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
                        var actor=authentication!=null && authentication.getPrincipal() instanceof SentinelSession principal ? principal.accountId() : null;
                        service.denied(actor,req.getRemoteAddr());
                    } catch(RuntimeException ignored) { /* Bounded audit sampling; never log secrets or internal exceptions. */ }
                    SentinelSessionFilter.error(res,403,"ACCESS_DENIED");
                }))
            .formLogin(config -> config.disable()).httpBasic(config -> config.disable()).logout(config -> config.disable());
        return http.build();
    }
}
