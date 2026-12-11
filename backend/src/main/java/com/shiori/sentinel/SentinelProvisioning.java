package com.shiori.sentinel;

import java.io.Console;
import java.time.Clock;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

/** Explicit console program, never an application-startup bean or public endpoint. No migrations run here. */
public final class SentinelProvisioning {
    private SentinelProvisioning() {}
    public static void main(String[] args) {
        Console console=System.console();
        if(console==null || args.length!=1 || !(args[0].equals("bootstrap") || args[0].equals("offline-recover")))
            throw new IllegalStateException("Use an interactive terminal and an explicit provisioning action");
        if(!"true".equals(System.getenv("SENTINEL_PROVISIONING_ENABLED"))) throw new IllegalStateException("Explicit provisioning is disabled");
        String url=required("DB_URL");
        if(!url.startsWith("jdbc:postgresql://") || url.matches("(?i).*[?&](password|user)=.*") || url.contains("@")) throw new IllegalStateException("Use a PostgreSQL JDBC URL without embedded credentials");
        var datasource=new DriverManagerDataSource(url,required("DB_USERNAME"),required("DB_PASSWORD"));
        var store=new SentinelStore(new JdbcTemplate(datasource),new TransactionTemplate(new DataSourceTransactionManager(datasource)));
        var crypto=SentinelCrypto.configured(required("SENTINEL_TOTP_KEY"),System.getenv().getOrDefault("SENTINEL_TOTP_KEY_VERSION","v1"));
        var service=new SentinelService(store,crypto,new SentinelIdentity(),new BCryptPasswordEncoder(12),Clock.systemUTC(),true,900,28800);
        SentinelService.Invitation invitation;
        if(args[0].equals("bootstrap")) {
            invitation=service.bootstrap(console.readLine("Initial Super Admin display name: "));
        } else {
            if(!"true".equals(System.getenv("SENTINEL_OFFLINE_RECOVERY_ENABLED"))) throw new IllegalStateException("Offline recovery is disabled");
            String id=console.readLine("Exact Super Admin ID: ");
            if(!"RESET MFA AND REVOKE SESSIONS".equals(console.readLine("Type RESET MFA AND REVOKE SESSIONS to confirm: "))) throw new IllegalStateException("Cancelled");
            invitation=service.offlineRecover(id);
        }
        console.printf("Administrator ID: %s%nOne-time enrollment token: %s%nExpires: %s%n",invitation.administratorId(),invitation.invitationToken(),invitation.expiresAt());
        console.printf("Deliver directly through an approved private channel. No email was sent. Enrollment is mandatory.%n");
    }
    private static String required(String key) {
        String value=System.getenv(key);
        if(value==null || value.isBlank()) throw new IllegalStateException("Missing required configuration: "+key);
        return value;
    }
}
