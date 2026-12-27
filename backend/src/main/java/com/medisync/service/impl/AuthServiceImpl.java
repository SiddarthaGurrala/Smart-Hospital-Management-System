
package com.medisync.service.impl;

import com.medisync.dto.auth.*;
import com.medisync.entity.User;
import com.medisync.entity.Patient;
import com.medisync.enums.Role;
import com.medisync.enums.Gender;
import com.medisync.enums.DoctorStatus;
import com.medisync.exception.ConflictException;
import com.medisync.repository.UserRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.DoctorRepository;
import com.medisync.security.JwtUtil;
import com.medisync.service.AuthService;

import lombok.RequiredArgsConstructor;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // Patient Registration
    @Override
    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = normalizeEmail(request.email());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException(
                    "Email is already registered"
            );
        }

        validatePasswordLength(request.password());

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(email)
                .passwordHash(
                        passwordEncoder.encode(request.password())
                )
                .phone(request.phone())
                .role(Role.PATIENT)
                .active(true)
                .build();

        User savedUser;

        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException(
                    "Unable to register account with the provided details"
            );
        }

        Patient patient = Patient.builder()
                .user(savedUser)
                .gender(Gender.valueOf(request.gender()))
                .dateOfBirth(request.dateOfBirth())
                .build();

        Patient savedPatient = patientRepository.save(patient);

        return new RegisterResponse(
                savedUser.getId(),
                savedPatient.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().name()
        );
    }

    // Login
    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        String email = normalizeEmail(request.email());

        validatePasswordLength(request.password());

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )) {
            throw new BadCredentialsException(
                    "Invalid email or password"
            );
        }

        validateAccount(user);

        String token = jwtUtil.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole().name()
        );

        return new LoginResponse(
                token,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    // Get Current Authenticated User
    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Account is unavailable"
                        )
                );

        validateAccount(user);

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    // Validate Account Status
    private void validateAccount(User user) {

        if (!user.isActive()) {
            throw new BadCredentialsException(
                    "Account is unavailable"
            );
        }

        if (user.getRole() == Role.DOCTOR) {

            boolean activeDoctor = doctorRepository
                    .findByUser_Id(user.getId())
                    .map(doctor ->
                            doctor.getStatus() == DoctorStatus.ACTIVE
                    )
                    .orElse(false);

            if (!activeDoctor) {
                throw new BadCredentialsException(
                        "Account is unavailable"
                );
            }
        }

        if (user.getRole() == Role.PATIENT &&
                !patientRepository.existsByUser_Id(user.getId())) {

            throw new BadCredentialsException(
                    "Account is unavailable"
            );
        }
    }

    // Normalize Email
    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    // BCrypt supports a maximum of 72 password bytes
    private void validatePasswordLength(String password) {

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException(
                    "Password must not exceed 72 bytes"
            );
        }
    }
}
