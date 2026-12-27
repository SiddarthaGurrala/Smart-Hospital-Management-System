
package com.medisync.security;

import com.medisync.entity.User;
import com.medisync.entity.Doctor;
import com.medisync.enums.Role;
import com.medisync.enums.DoctorStatus;
import com.medisync.repository.*;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.security.core.context.SecurityContextHolder;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtAuthenticationFilterTest {

    private JwtUtil jwtUtil;
    private JwtAuthenticationFilter filter;

    private UserRepository userRepository;
    private PatientRepository patientRepository;
    private DoctorRepository doctorRepository;

    @BeforeEach
    void setUp() {

        SecurityContextHolder.clearContext();

        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);

        String secret = Base64.getEncoder()
                .encodeToString(key);

        jwtUtil = new JwtUtil(secret, 86400000L);

        userRepository = mock(UserRepository.class);
        patientRepository = mock(PatientRepository.class);
        doctorRepository = mock(DoctorRepository.class);

        filter = new JwtAuthenticationFilter(
                jwtUtil,
                userRepository,
                patientRepository,
                doctorRepository
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private User createUser(Role role) {

        return User.builder()
                .id(1L)
                .email("test@example.com")
                .fullName("Test User")
                .role(role)
                .active(true)
                .build();
    }

    private void executeFilter(String token)
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain chain = new MockFilterChain();

        if (token != null) {
            request.addHeader(
                    "Authorization",
                    "Bearer " + token
            );
        }

        filter.doFilter(request, response, chain);
    }

    @Test
    void shouldAuthenticatePatient() throws Exception {

        User user = createUser(Role.PATIENT);

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(user));

        when(patientRepository.existsByUser_Id(1L))
                .thenReturn(true);

        executeFilter(jwtUtil.generateToken(
                1L,
                user.getEmail(),
                "PATIENT"
        ));

        var authentication = SecurityContextHolder
                .getContext().getAuthentication();

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_PATIENT")
                ));
    }

    @Test
    void shouldAuthenticateDoctor() throws Exception {

        User user = createUser(Role.DOCTOR);

        Doctor doctor = Doctor.builder()
                .user(user)
                .status(DoctorStatus.ACTIVE)
                .build();

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(user));

        when(doctorRepository.findByUser_Id(1L))
                .thenReturn(Optional.of(doctor));

        executeFilter(jwtUtil.generateToken(
                1L,
                user.getEmail(),
                "DOCTOR"
        ));

        var authentication = SecurityContextHolder
                .getContext().getAuthentication();

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_DOCTOR")
                ));
    }

    @Test
    void shouldAuthenticateAdmin() throws Exception {

        User user = createUser(Role.SUPER_ADMIN);

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(user));

        executeFilter(jwtUtil.generateToken(
                1L,
                user.getEmail(),
                "SUPER_ADMIN"
        ));

        var authentication = SecurityContextHolder
                .getContext().getAuthentication();

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_SUPER_ADMIN")
                ));
    }

    @Test
    void shouldRejectInvalidToken() throws Exception {

        executeFilter("invalid-token");

        assertNull(SecurityContextHolder
                .getContext().getAuthentication());

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectMissingToken() throws Exception {

        executeFilter(null);

        assertNull(SecurityContextHolder
                .getContext().getAuthentication());

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectInactiveUser() throws Exception {

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.empty());

        executeFilter(jwtUtil.generateToken(
                1L,
                "test@example.com",
                "PATIENT"
        ));

        assertNull(SecurityContextHolder
                .getContext().getAuthentication());
    }

    @Test
    void shouldRejectInactiveDoctor() throws Exception {

        User user = createUser(Role.DOCTOR);

        Doctor doctor = Doctor.builder()
                .user(user)
                .status(DoctorStatus.INACTIVE)
                .build();

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(user));

        when(doctorRepository.findByUser_Id(1L))
                .thenReturn(Optional.of(doctor));

        executeFilter(jwtUtil.generateToken(
                1L,
                user.getEmail(),
                "DOCTOR"
        ));

        assertNull(SecurityContextHolder
                .getContext().getAuthentication());
    }

    @Test
    void shouldRejectRoleMismatch() throws Exception {

        User user = createUser(Role.PATIENT);

        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(user));

        executeFilter(jwtUtil.generateToken(
                1L,
                user.getEmail(),
                "SUPER_ADMIN"
        ));

        assertNull(SecurityContextHolder
                .getContext().getAuthentication());
    }
}
