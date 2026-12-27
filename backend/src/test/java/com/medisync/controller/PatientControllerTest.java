package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.dashboard.PatientDashboardResponse;
import com.medisync.dto.patient.PatientProfileResponse;
import com.medisync.dto.appointment.AppointmentResponse;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PatientControllerTest {

    private PatientController patientController;

    private PatientService patientService;
    private DashboardService dashboardService;
    private AppointmentService appointmentService;
    private PrescriptionService prescriptionService;
    private PaymentService paymentService;

    private AuthenticatedUser user;

    @BeforeEach
    void setUp() {

        patientService = mock(PatientService.class);
        dashboardService = mock(DashboardService.class);
        appointmentService = mock(AppointmentService.class);
        prescriptionService = mock(PrescriptionService.class);
        paymentService = mock(PaymentService.class);

        patientController = new PatientController(
                patientService,
                dashboardService,
                appointmentService,
                prescriptionService,
                paymentService
        );

        user = new AuthenticatedUser(
                1L,
                "patient@example.com",
                "PATIENT"
        );
    }

    @Test
    void shouldRetrievePatientDashboard() {

        PatientDashboardResponse dashboard =
                new PatientDashboardResponse(
                        5L,
                        2L,
                        3L,
                        3L,
                        1L,
                        new BigDecimal("500.00")
                );

        when(dashboardService.getPatientDashboard(1L))
                .thenReturn(dashboard);

        ResponseEntity<ApiResponse<PatientDashboardResponse>>
                response = patientController.getDashboard(user);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertEquals(dashboard, response.getBody().data());

        verify(dashboardService).getPatientDashboard(1L);
    }

    @Test
    void shouldRetrievePatientProfile() {

        PatientProfileResponse profile =
                new PatientProfileResponse(
                        10L,
                        1L,
                        "Test Patient",
                        "patient@example.com",
                        "9876543210",
                        "MALE",
                        LocalDate.of(2002, 5, 10),
                        "Hyderabad",
                        "O+"
                );

        when(patientService.getProfile(1L))
                .thenReturn(profile);

        var response = patientController.getProfile(user);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertEquals(profile, response.getBody().data());

        verify(patientService).getProfile(1L);
    }

    @Test
    void shouldRetrievePatientAppointments() {

        when(appointmentService
                .getPatientAppointments(1L, null))
                .thenReturn(List.of());

        ResponseEntity<ApiResponse<List<AppointmentResponse>>>
                response = patientController
                        .getAppointments(user, null);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertTrue(response.getBody().data().isEmpty());

        verify(appointmentService)
                .getPatientAppointments(1L, null);
    }

    @Test
    void shouldRetrievePatientPrescriptions() {

        when(prescriptionService
                .getPatientPrescriptions(1L))
                .thenReturn(List.of());

        var response = patientController.getPrescriptions(user);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());

        verify(prescriptionService)
                .getPatientPrescriptions(1L);
    }

    @Test
    void shouldRetrievePatientPayments() {

        when(paymentService.getPatientPayments(1L))
                .thenReturn(List.of());

        var response = patientController.getPayments(user);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());

        verify(paymentService).getPatientPayments(1L);
    }
}