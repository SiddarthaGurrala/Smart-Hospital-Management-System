
package com.medisync.service;

import com.medisync.dto.auth.*;
import com.medisync.entity.User;
import com.medisync.entity.Patient;
import com.medisync.entity.Doctor;
import com.medisync.enums.Role;
import com.medisync.enums.DoctorStatus;
import com.medisync.exception.ConflictException;
import com.medisync.repository.*;
import com.medisync.security.JwtUtil;
import com.medisync.service.impl.AuthServiceImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class AuthServiceImplTest {

    private UserRepository userRepository;
    private PatientRepository patientRepository;
    private DoctorRepository doctorRepository;
    private PasswordEncoder passwordEncoder;
    private JwtUtil jwtUtil;

    private AuthServiceImpl authService;
    private User user;
    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);
        patientRepository = mock(PatientRepository.class);
        doctorRepository = mock(DoctorRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        jwtUtil = mock(JwtUtil.class);

        authService = new AuthServiceImpl(
                userRepository,
                patientRepository,
                doctorRepository,
                passwordEncoder,
                jwtUtil
        );

        user = User.builder()
                .id(1L)
                .fullName("Test Patient")
                .email("patient@example.com")
                .passwordHash("hashed-password")
                .phone("9876543210")
                .role(Role.PATIENT)
                .active(true)
                .build();

        registerRequest = new RegisterRequest(
                "Test Patient",
                "patient@example.com",
                "Test12345",
                "9876543210",
                "MALE",
                LocalDate.of(2002, 5, 10)
        );
    }

    @Test
    void shouldRegisterPatientSuccessfully() {

        when(userRepository.existsByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(false);

        when(passwordEncoder.encode("Test12345"))
                .thenReturn("hashed-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenAnswer(invocation -> {
                    User saved = invocation.getArgument(0);
                    saved.setId(1L);
                    return saved;
                });

        when(patientRepository.save(any(Patient.class)))
                .thenAnswer(invocation -> {
                    Patient saved = invocation.getArgument(0);
                    saved.setId(10L);
                    return saved;
                });

        RegisterResponse response =
                authService.register(registerRequest);

        assertEquals(1L, response.userId());
        assertEquals(10L, response.patientId());
        assertEquals("PATIENT", response.role());

        verify(passwordEncoder).encode("Test12345");

        verify(userRepository).saveAndFlush(
                argThat(saved ->
                        "hashed-password".equals(saved.getPasswordHash())
                        && saved.getRole() == Role.PATIENT
                )
        );

        verify(patientRepository).save(any(Patient.class));
    }

    @Test
    void shouldRejectDuplicateEmail() {

        when(userRepository.existsByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(true);

        assertThrows(
                ConflictException.class,
                () -> authService.register(registerRequest)
        );

        verify(userRepository, never())
                .saveAndFlush(any(User.class));

        verifyNoInteractions(patientRepository);
    }

    @Test
    void shouldLoginSuccessfully() {

        when(userRepository.findByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "Test12345",
                "hashed-password"
        )).thenReturn(true);

        when(patientRepository.existsByUser_Id(1L))
                .thenReturn(true);

        when(jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        )).thenReturn("mock-jwt-token");

        LoginResponse response = authService.login(
                new LoginRequest(
                        "patient@example.com",
                        "Test12345"
                )
        );

        assertEquals("mock-jwt-token", response.token());
        assertEquals("Bearer", response.tokenType());
        assertEquals("PATIENT", response.role());
    }

    @Test
    void shouldRejectInvalidPassword() {

        when(userRepository.findByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "wrong-password",
                "hashed-password"
        )).thenReturn(false);

        assertThrows(
                BadCredentialsException.class,
                () -> authService.login(
                        new LoginRequest(
                                "patient@example.com",
                                "wrong-password"
                        )
                )
        );

        verifyNoInteractions(jwtUtil);
    }

    @Test
    void shouldRejectUnknownUser() {

        when(userRepository.findByEmailIgnoreCase(
                "unknown@example.com"
        )).thenReturn(Optional.empty());

        assertThrows(
                BadCredentialsException.class,
                () -> authService.login(
                        new LoginRequest(
                                "unknown@example.com",
                                "Test12345"
                        )
                )
        );
    }

    @Test
    void shouldRejectInactiveUser() {

        user.setActive(false);

        when(userRepository.findByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "Test12345",
                "hashed-password"
        )).thenReturn(true);

        assertThrows(
                BadCredentialsException.class,
                () -> authService.login(
                        new LoginRequest(
                                "patient@example.com",
                                "Test12345"
                        )
                )
        );

        verifyNoInteractions(jwtUtil);
    }

    @Test
    void shouldRejectInactiveDoctor() {

        user.setRole(Role.DOCTOR);

        Doctor doctor = Doctor.builder()
                .user(user)
                .status(DoctorStatus.INACTIVE)
                .build();

        when(userRepository.findByEmailIgnoreCase(
                "patient@example.com"
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "Test12345",
                "hashed-password"
        )).thenReturn(true);

        when(doctorRepository.findByUser_Id(1L))
                .thenReturn(Optional.of(doctor));

        assertThrows(
                BadCredentialsException.class,
                () -> authService.login(
                        new LoginRequest(
                                "patient@example.com",
                                "Test12345"
                        )
                )
        );

        verifyNoInteractions(jwtUtil);
    }

    @Test
    void shouldGetCurrentUser() {

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(patientRepository.existsByUser_Id(1L))
                .thenReturn(true);

        UserResponse response =
                authService.getCurrentUser(1L);

        assertEquals(1L, response.userId());
        assertEquals("patient@example.com", response.email());
        assertEquals("PATIENT", response.role());
    }

    @Test
    void shouldRejectMissingPatientProfile() {

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(patientRepository.existsByUser_Id(1L))
                .thenReturn(false);

        assertThrows(
                BadCredentialsException.class,
                () -> authService.getCurrentUser(1L)
        );
    }
}
