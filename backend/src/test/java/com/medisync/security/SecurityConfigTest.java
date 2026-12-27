
package com.medisync.security;

import com.medisync.config.SecurityConfig;
import com.medisync.entity.User;
import com.medisync.entity.Doctor;
import com.medisync.enums.Role;
import com.medisync.enums.DoctorStatus;
import com.medisync.repository.UserRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.DoctorRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

import static org.mockito.Mockito.when;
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

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private PatientRepository patientRepository;

    @MockitoBean
    private DoctorRepository doctorRepository;

    private String patientToken;
    private String doctorToken;
    private String adminToken;

    @BeforeEach
    void setUp() {

        // Create mock patient account
        User patient = User.builder()
                .id(1L)
                .fullName("Test Patient")
                .email("patient@example.com")
                .role(Role.PATIENT)
                .active(true)
                .build();

        // Create mock doctor account
        User doctor = User.builder()
                .id(2L)
                .fullName("Test Doctor")
                .email("doctor@example.com")
                .role(Role.DOCTOR)
                .active(true)
                .build();

        // Create mock super admin account
        User admin = User.builder()
                .id(3L)
                .fullName("Test Admin")
                .email("admin@example.com")
                .role(Role.SUPER_ADMIN)
                .active(true)
                .build();

        // Create active doctor profile
        Doctor doctorProfile = Doctor.builder()
                .id(1L)
                .user(doctor)
                .status(DoctorStatus.ACTIVE)
                .build();

        // Mock user repository responses
        when(userRepository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(patient));

        when(userRepository.findByIdAndActiveTrue(2L))
                .thenReturn(Optional.of(doctor));

        when(userRepository.findByIdAndActiveTrue(3L))
                .thenReturn(Optional.of(admin));

        // Mock patient profile verification
        when(patientRepository.existsByUser_Id(1L))
                .thenReturn(true);

        // Mock doctor profile verification
        when(doctorRepository.findByUser_Id(2L))
                .thenReturn(Optional.of(doctorProfile));

        // Generate patient JWT
        patientToken = jwtUtil.generateToken(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        // Generate doctor JWT
        doctorToken = jwtUtil.generateToken(
                2L,
                "doctor@example.com",
                "DOCTOR"
        );

        // Generate super admin JWT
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
                        "Patient access granted"
                ));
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
                        "Doctor access granted"
                ));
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
                        "Admin access granted"
                ));
    }

    // Test 10: Public login endpoint
    @Test
    void shouldAllowPublicLoginEndpoint() throws Exception {

        mockMvc.perform(post("/api/auth/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Login endpoint accessible"
                ));
    }

    // Test 11: Public registration endpoint
    @Test
    void shouldAllowPublicRegistrationEndpoint() throws Exception {

        mockMvc.perform(post("/api/auth/register"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Registration endpoint accessible"
                ));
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
