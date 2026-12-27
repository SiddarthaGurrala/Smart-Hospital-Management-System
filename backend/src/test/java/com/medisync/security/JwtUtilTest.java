package com.medisync.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.security.SecureRandom;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private String secret;

    @BeforeEach
    void setUp() {

        byte[] key = new byte[32];

        new SecureRandom().nextBytes(key);

        secret = Base64.getEncoder()
                .encodeToString(key);

        jwtUtil = new JwtUtil(secret, 86400000L);
    }

    // Test 1: Generate a valid JWT token
    @Test
    void shouldGenerateValidToken() {

        String token = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        assertNotNull(token);
        assertFalse(token.isBlank());
        assertTrue(jwtUtil.validateToken(token));
    }

    // Test 2: Extract user ID
    @Test
    void shouldExtractUserId() {

        String token = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        assertEquals(
                1L,
                jwtUtil.extractUserId(token)
        );
    }

    // Test 3: Extract email
    @Test
    void shouldExtractEmail() {

        String token = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        assertEquals(
                "patient@example.com",
                jwtUtil.extractEmail(token)
        );
    }

    // Test 4: Extract user role
    @Test
    void shouldExtractRole() {

        String token = jwtUtil.generateToken(
                2L,
                "doctor@example.com",
                "DOCTOR"
        );

        assertEquals(
                "DOCTOR",
                jwtUtil.extractRole(token)
        );
    }

    // Test 5: Reject invalid token
    @Test
    void shouldRejectInvalidToken() {

        assertFalse(
                jwtUtil.validateToken("invalid-token")
        );
    }

    // Test 6: Reject expired token
    @Test
    void shouldRejectExpiredToken() {

        JwtUtil expiredJwtUtil =
                new JwtUtil(secret, -60000L);

        String token = expiredJwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        assertFalse(
                jwtUtil.validateToken(token)
        );
    }
}