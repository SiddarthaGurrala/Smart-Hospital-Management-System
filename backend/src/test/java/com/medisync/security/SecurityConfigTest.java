package com.medisync.security;

import com.medisync.config.SecurityConfig;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = SecurityConfigTest.TestController.class)
@Import({
        SecurityConfig.class,
        JwtUtil.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        CustomAccessDeniedHandler.class,
        SecurityConfigTest.TestController.class
})
@TestPropertySource(properties = {
        "app.jwt.secret=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        "app.jwt.expiration=86400000",
        "app.cors.allowed-origins=http://localhost:5173"
})
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    private String patientToken;
    private String doctorToken;
    private String adminToken;

    @BeforeEach
    void setUp() {

        patientToken = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        doctorToken = jwtUtil.generateToken(
                2L,
                "doctor@example.com",
                "DOCTOR"
        );

        adminToken = jwtUtil.generateToken(
                3L,
                "admin@example.com",
                "SUPER_ADMIN"
        );
    }

    // Test 1: Unauthenticated access
    @Test
    void shouldRejectUnauthenticatedRequest() throws Exception {

        mockMvc.perform(get("/api/patient/dashboard"))
                .andExpect(status().isUnauthorized());
    }

    // Test 2: Invalid JWT
    @Test
    void shouldRejectInvalidToken() throws Exception {

        mockMvc.perform(get("/api/patient/dashboard")
                .header(
                        "Authorization",
                        "Bearer invalid-token"
                ))
                .andExpect(status().isUnauthorized());
    }

    // Test 3: Patient accessing patient portal
    @Test
    void shouldAllowPatientAccess() throws Exception {

        mockMvc.perform(get("/api/patient/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + patientToken
                ))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Patient access granted"));
    }

    // Test 4: Patient accessing doctor portal
    @Test
    void shouldDenyPatientAccessToDoctor() throws Exception {

        mockMvc.perform(get("/api/doctor/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + patientToken
                ))
                .andExpect(status().isForbidden());
    }

    // Test 5: Patient accessing admin portal
    @Test
    void shouldDenyPatientAccessToAdmin() throws Exception {

        mockMvc.perform(get("/api/admin/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + patientToken
                ))
                .andExpect(status().isForbidden());
    }

    // Test 6: Doctor accessing doctor portal
    @Test
    void shouldAllowDoctorAccess() throws Exception {

        mockMvc.perform(get("/api/doctor/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + doctorToken
                ))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Doctor access granted"));
    }

    // Test 7: Doctor accessing admin portal
    @Test
    void shouldDenyDoctorAccessToAdmin() throws Exception {

        mockMvc.perform(get("/api/admin/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + doctorToken
                ))
                .andExpect(status().isForbidden());
    }

    // Test 8: Doctor accessing patient portal
    @Test
    void shouldDenyDoctorAccessToPatient() throws Exception {

        mockMvc.perform(get("/api/patient/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + doctorToken
                ))
                .andExpect(status().isForbidden());
    }

    // Test 9: Super Admin accessing admin portal
    @Test
    void shouldAllowAdminAccess() throws Exception {

        mockMvc.perform(get("/api/admin/dashboard")
                .header(
                        "Authorization",
                        "Bearer " + adminToken
                ))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Admin access granted"));
    }

    // Test 10: Public login endpoint
    @Test
    void shouldAllowPublicLoginEndpoint() throws Exception {

        mockMvc.perform(post("/api/auth/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Login endpoint accessible"));
    }

    // Test 11: Public registration endpoint
    @Test
    void shouldAllowPublicRegistrationEndpoint() throws Exception {

        mockMvc.perform(post("/api/auth/register"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Registration endpoint accessible"));
    }

    // Test-only controller
    @RestController
    public static class TestController {

        @GetMapping("/api/patient/dashboard")
        public String patientDashboard() {

            return "Patient access granted";
        }

        @GetMapping("/api/doctor/dashboard")
        public String doctorDashboard() {

            return "Doctor access granted";
        }

        @GetMapping("/api/admin/dashboard")
        public String adminDashboard() {

            return "Admin access granted";
        }

        @PostMapping("/api/auth/login")
        public String login() {

            return "Login endpoint accessible";
        }

        @PostMapping("/api/auth/register")
        public String register() {

            return "Registration endpoint accessible";
        }
    }
}