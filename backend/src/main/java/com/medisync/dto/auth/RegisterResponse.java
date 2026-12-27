package com.medisync.dto.auth;

public record RegisterResponse(
        Long userId,
        Long patientId,
        String fullName,
        String email,
        String role
) {}