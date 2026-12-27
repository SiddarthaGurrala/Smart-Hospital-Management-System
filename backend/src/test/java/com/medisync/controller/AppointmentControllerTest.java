package com.medisync.controller;

import com.medisync.dto.appointment.*;
import com.medisync.exception.ConflictException;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.AppointmentService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AppointmentControllerTest {

    private AppointmentController appointmentController;
    private AppointmentService appointmentService;

    private AuthenticatedUser user;
    private AppointmentRequest request;

    @BeforeEach
    void setUp() {

        appointmentService = mock(AppointmentService.class);

        appointmentController =
                new AppointmentController(appointmentService);

        user = new AuthenticatedUser(
                1L,
                "patient@example.com",
                "PATIENT"
        );

        request = new AppointmentRequest(
                2L,
                3L,
                LocalDate.now().plusDays(1),
                LocalTime.of(10, 0),
                "General health checkup"
        );
    }

    @Test
    void shouldBookAppointmentSuccessfully() {

        AppointmentResponse appointment =
                new AppointmentResponse(
                        100L,
                        10L,
                        "Test Patient",
                        2L,
                        "Test Doctor",
                        3L,
                        "General Consultation",
                        request.appointmentDate(),
                        request.appointmentTime(),
                        request.reason(),
                        "BOOKED",
                        new BigDecimal("500.00"),
                        "PENDING",
                        null
                );

        when(appointmentService.bookAppointment(1L, request))
                .thenReturn(appointment);

        var response = appointmentController
                .bookAppointment(user, request);

        assertEquals(201, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertEquals(appointment, response.getBody().data());

        verify(appointmentService)
                .bookAppointment(1L, request);
    }

    @Test
    void shouldRejectAlreadyBookedSlot() {

        when(appointmentService.bookAppointment(1L, request))
                .thenThrow(new ConflictException(
                        "Appointment slot already booked"));

        ConflictException exception = assertThrows(
                ConflictException.class,
                () -> appointmentController
                        .bookAppointment(user, request)
        );

        assertEquals(
                "Appointment slot already booked",
                exception.getMessage()
        );
    }
}