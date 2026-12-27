package com.medisync.controller;

import com.medisync.dto.dashboard.DoctorDashboardResponse;
import com.medisync.dto.appointment.AppointmentStatusRequest;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DoctorControllerTest {

    private DoctorController doctorController;

    private DoctorService doctorService;
    private DashboardService dashboardService;
    private AppointmentService appointmentService;
    private PrescriptionService prescriptionService;

    private AuthenticatedUser user;

    @BeforeEach
    void setUp() {

        doctorService = mock(DoctorService.class);
        dashboardService = mock(DashboardService.class);
        appointmentService = mock(AppointmentService.class);
        prescriptionService = mock(PrescriptionService.class);

        doctorController = new DoctorController(
                doctorService,
                dashboardService,
                appointmentService,
                prescriptionService
        );

        user = new AuthenticatedUser(
                2L,
                "doctor@example.com",
                "DOCTOR"
        );
    }

    @Test
    void shouldRetrieveDoctorDashboard() {

        DoctorDashboardResponse dashboard =
                new DoctorDashboardResponse(
                        10L,
                        5L,
                        5L,
                        50L,
                        8
                );

        when(dashboardService.getDoctorDashboard(2L))
                .thenReturn(dashboard);

        var response = doctorController.getDashboard(user);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertEquals(dashboard, response.getBody().data());

        verify(dashboardService).getDoctorDashboard(2L);
    }

    @Test
    void shouldRetrieveDoctorAppointments() {

        LocalDate date = LocalDate.now();

        when(appointmentService.getDoctorAppointments(2L, date))
                .thenReturn(List.of());

        var response = doctorController.getAppointments(
                user, date);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertTrue(response.getBody().data().isEmpty());

        verify(appointmentService)
                .getDoctorAppointments(2L, date);
    }

    @Test
    void shouldUpdateAppointmentStatus() {

        AppointmentStatusRequest request =
                new AppointmentStatusRequest("COMPLETED");

        var response = doctorController
                .updateAppointmentStatus(user, 10L, request);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());

        verify(appointmentService)
                .updateAppointmentStatus(2L, 10L, request);
    }

    @Test
    void shouldRequestPatientHistory() {

        var response = doctorController
                .getPatientHistory(user, 5L);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());

        verify(prescriptionService)
                .getPatientHistory(2L, 5L);
    }
}