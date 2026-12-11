package com.shiori.sentinel;

import static org.junit.jupiter.api.Assertions.*;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashSet;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SentinelPrimitivesTest {
    @Test void identifiersHaveIndependentSuffixCompositionAndNoCaseFolding() {
        var generator=new SentinelIdentity(); var seen=new HashSet<String>();
        for(var category:SentinelIdentity.Category.values()) for(int i=0;i<2000;i++) {
            String id=generator.generate(category);
            assertEquals(16,id.length()); assertTrue(SentinelIdentity.valid(id)); assertTrue(seen.add(id));
            assertTrue(id.startsWith(category==SentinelIdentity.Category.SUPER_ADMIN?"SA@":"MD@"));
        }
        for(String id:new String[]{"SA@abcdefghijkl!","SA@ABCDEFGHIJK1!","SA@123456789012!","SA@Abcdef12345?","SA@Ab1!shor","sa@Abcdef12345!"}) assertFalse(SentinelIdentity.valid(id));
        assertTrue(SentinelIdentity.valid("SA@Ab1!short"));
        assertFalse(SentinelIdentity.valid("SA@Ab1!shortxxxxx"));
        assertTrue(SentinelIdentity.valid("SA@Abcdef12!"+"x"));
        assertFalse(SentinelIdentity.valid(null));
    }
    @Test void rfc6238AppendixBVectorsAllAlgorithms() {
        long[] times={59,1111111109,1111111111,1234567890,2000000000,20000000000L};
        String[][] values={{"94287082","07081804","14050471","89005924","69279037","65353130"},
            {"46119246","68084774","67062674","91819424","90698825","77737706"},
            {"90693936","25091201","99943326","93441116","38618901","47863826"}};
        String[] algorithms={"HmacSHA1","HmacSHA256","HmacSHA512"};
        String[] seeds={"12345678901234567890","12345678901234567890123456789012","1234567890123456789012345678901234567890123456789012345678901234"};
        for(int a=0;a<3;a++) for(int i=0;i<times.length;i++) assertEquals(values[a][i],SentinelCrypto.otp(seeds[a].getBytes(StandardCharsets.US_ASCII),times[i]/30,8,algorithms[a]));
    }
    @Test void sixDigitWindowAndReplayGuard() {
        byte[] seed="12345678901234567890".getBytes(StandardCharsets.US_ASCII);
        assertEquals(1,SentinelCrypto.verify(seed,"287082",59,-1));
        assertEquals(-1,SentinelCrypto.verify(seed,"287082",59,1));
        assertEquals(-1,SentinelCrypto.verify(seed,"287082",200,-1));
        assertEquals(-1,SentinelCrypto.verify(seed," 287082",59,-1));
        assertEquals(-1,SentinelCrypto.verify(seed,"１２３４５６",59,-1));
        assertEquals("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ",SentinelCrypto.base32(seed));
    }
    @Test void authenticatedEncryptionIsRandomizedAndBoundToAccountAndKeyVersion() {
        byte[] key=new byte[32]; new java.security.SecureRandom().nextBytes(key);
        var crypto=new SentinelCrypto(Map.of("v1",key),"v1"); byte[] seed=crypto.seed();
        String a=crypto.encrypt(seed,"account-a"),b=crypto.encrypt(seed,"account-a");
        assertNotEquals(a,b); assertArrayEquals(seed,crypto.decrypt(a,"v1","account-a"));
        assertThrows(IllegalStateException.class,()->crypto.decrypt(a,"v1","account-b"));
        assertThrows(IllegalStateException.class,()->crypto.decrypt(a,"v2","account-a"));
        byte[] tampered=Base64.getDecoder().decode(a); tampered[tampered.length-1]^=1;
        assertThrows(IllegalStateException.class,()->crypto.decrypt(Base64.getEncoder().encodeToString(tampered),"v1","account-a"));
        var unavailable=new SentinelCrypto(Map.of(),"v1"); assertFalse(unavailable.available());
        assertThrows(IllegalStateException.class,()->unavailable.encrypt(seed,"a"));
        assertThrows(IllegalStateException.class,()->new SentinelCrypto(Map.of("v1",new byte[16]),"v1"));
    }
    @Test void passwordByteLimitAndSecretSafeRepresentations() {
        SentinelService.passwordPolicy("A long passphrase with spaces");
        SentinelService.passwordPolicy("a".repeat(72));
        assertThrows(SentinelProblem.class,()->SentinelService.passwordPolicy("a".repeat(73)));
        assertThrows(SentinelProblem.class,()->SentinelService.passwordPolicy("😀".repeat(20)));
        assertThrows(SentinelProblem.class,()->SentinelService.passwordPolicy("short"));
        assertFalse(new SentinelController.Login("id","do-not-log",SentinelIdentity.Category.SUPER_ADMIN).toString().contains("do-not-log"));
        assertThrows(IllegalStateException.class,()->SentinelProvisioning.main(new String[0]));
    }
}
