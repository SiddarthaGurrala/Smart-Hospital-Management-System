package com.medisync.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockFilterChain;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.security.SecureRandom;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtAuthenticationFilterTest {

    private JwtUtil jwtUtil;
    private JwtAuthenticationFilter filter;

    @BeforeEach
    void setUp() {

        SecurityContextHolder.clearContext();

        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);

        String secret = Base64.getEncoder()
                .encodeToString(key);

        jwtUtil = new JwtUtil(secret, 86400000L);

        filter = new JwtAuthenticationFilter(jwtUtil);
    }

    @AfterEach
    void cleanUp() {

        SecurityContextHolder.clearContext();
    }

    @Test
    void shouldAuthenticateValidPatientToken()
            throws Exception {

        String token = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        filter.doFilter(
                request,
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);
        assertTrue(authentication.isAuthenticated());

        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        assertEquals(1L, user.userId());
        assertEquals("PATIENT", user.role());

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_PATIENT")));
    }

    @Test
    void shouldAuthenticateDoctorToken()
            throws Exception {

        String token = jwtUtil.generateToken(
                2L,
                "doctor@example.com",
                "DOCTOR"
        );

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        filter.doFilter(
                request,
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_DOCTOR")));
    }

    @Test
    void shouldAuthenticateSuperAdminToken()
            throws Exception {

        String token = jwtUtil.generateToken(
                3L,
                "admin@example.com",
                "SUPER_ADMIN"
        );

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        filter.doFilter(
                request,
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_SUPER_ADMIN")));
    }

    @Test
    void shouldRejectInvalidToken()
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer invalid-token"
        );

        filter.doFilter(
                request,
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(SecurityContextHolder.getContext()
                .getAuthentication());
    }

    @Test
    void shouldNotAuthenticateMissingToken()
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        filter.doFilter(
                request,
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(SecurityContextHolder.getContext()
                .getAuthentication());
    }
}