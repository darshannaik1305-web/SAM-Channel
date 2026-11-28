package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.enums.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private final String secret = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private final long expirationMs = 3600000; // 1 hour

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(secret, expirationMs);
    }

    @Test
    @DisplayName("Generate token: produces valid non-empty signed JWT containing email and role")
    void testGenerateToken() {
        String email = "test@example.com";
        String userId = "user123";
        Role role = Role.USER;

        String token = jwtService.generateToken(userId, email, role);

        assertNotNull(token);
        assertFalse(token.trim().isEmpty());
        assertEquals(email, jwtService.extractUsername(token));
        assertEquals(userId, jwtService.extractUserId(token));
        assertEquals("USER", jwtService.extractRole(token));
        assertTrue(jwtService.validateToken(token));
        assertTrue(jwtService.isTokenValid(token, email));
    }

    @Test
    @DisplayName("Validate token: valid token matches user email case-insensitively")
    void testValidateTokenValid() {
        String token = jwtService.generateToken("user456", "admin@company.com", Role.SUPER_ADMIN);

        assertTrue(jwtService.isTokenValid(token, "ADMIN@COMPANY.COM"));
        assertFalse(jwtService.isTokenValid(token, "other@company.com"));
    }

    @Test
    @DisplayName("Validate token: rejects tampered or malformed token")
    void testValidateTokenInvalid() {
        String invalidToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.malformed.signature";

        assertFalse(jwtService.validateToken(invalidToken));
        assertFalse(jwtService.isTokenValid(invalidToken, "test@example.com"));
    }

    @Test
    @DisplayName("Validate token: expired token is rejected")
    void testValidateTokenExpired() {
        // JwtService with negative expiration (already expired)
        JwtService expiredJwtService = new JwtService(secret, -5000);
        String token = expiredJwtService.generateToken("user789", "expired@example.com", Role.USER);

        assertFalse(expiredJwtService.validateToken(token));
        assertFalse(expiredJwtService.isTokenValid(token, "expired@example.com"));
    }
}
