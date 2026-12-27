package com.medisync.controller;

import com.medisync.dto.appointment.*;
import com.medisync.dto.common.ApiResponse;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.AppointmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/appointments")
@Tag(name = "Appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(
            AppointmentService appointmentService) {

        this.appointmentService = appointmentService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AppointmentResponse>>
            bookAppointment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody AppointmentRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Appointment booked successfully",
                        appointmentService.bookAppointment(
                                user.userId(), request)));
    }
}