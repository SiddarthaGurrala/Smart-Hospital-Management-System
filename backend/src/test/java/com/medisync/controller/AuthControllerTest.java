package com.medisync.controller;

import com.medisync.dto.auth.*;
import com.medisync.exception.GlobalExceptionHandler;
import com.medisync.service.AuthService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthControllerTest {

    private MockMvc mockMvc;
    private AuthService authService;

    @BeforeEach
    void setUp() {

        authService = mock(AuthService.class);

        mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(authService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void shouldRegisterPatientSuccessfully() throws Exception {

        RegisterResponse response = new RegisterResponse(
                1L,
                1L,
                "Test Patient",
                "patient@example.com",
                "PATIENT"
        );

        when(authService.register(any(RegisterRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Test Patient",
                      "email": "patient@example.com",
                      "password": "Test12345",
                      "phone": "9876543210",
                      "gender": "MALE",
                      "dateOfBirth": "2002-05-10"
                    }
                    """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.role").value("PATIENT"));

        verify(authService).register(any(RegisterRequest.class));
    }

    @Test
    void shouldRejectInvalidRegistration() throws Exception {

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "",
                      "email": "invalid-email",
                      "password": "123",
                      "phone": "123"
                    }
                    """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        verifyNoInteractions(authService);
    }

    @Test
    void shouldLoginSuccessfully() throws Exception {

        LoginResponse response = new LoginResponse(
                "mock-jwt-token",
                "Bearer",
                1L,
                "Test Patient",
                "patient@example.com",
                "PATIENT"
        );

        when(authService.login(any(LoginRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "patient@example.com",
                      "password": "Test12345"
                    }
                    """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token")
                        .value("mock-jwt-token"));
    }

    @Test
    void shouldRejectInvalidLogin() throws Exception {

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "invalid",
                      "password": ""
                    }
                    """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        verifyNoInteractions(authService);
    }
}