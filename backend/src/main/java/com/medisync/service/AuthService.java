package com.medisync.service;

import com.medisync.dto.auth.*;

public interface AuthService {

    RegisterResponse register(RegisterRequest request);

    LoginResponse login(LoginRequest request);

    UserResponse getCurrentUser(Long userId);
}