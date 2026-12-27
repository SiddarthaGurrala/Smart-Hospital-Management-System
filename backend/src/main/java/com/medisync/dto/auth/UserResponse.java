package com.medisync.dto.auth;

public record UserResponse(
        Long userId,
        String fullName,
        String email,
        String role
) {}