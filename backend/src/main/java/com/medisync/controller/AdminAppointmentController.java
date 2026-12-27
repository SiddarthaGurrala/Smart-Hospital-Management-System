package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.appointment.*;
import com.medisync.service.AppointmentService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/admin/appointments")
@Tag(name = "Admin Appointment Management")
public class AdminAppointmentController {

    private final AppointmentService appointmentService;

    public AdminAppointmentController(
            AppointmentService appointmentService) {

        this.appointmentService = appointmentService;
    }

    // View all hospital appointments
    @GetMapping
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>>
            getAllAppointments() {

        return ResponseEntity.ok(ApiResponse.success(
                "Appointments retrieved successfully",
                appointmentService.getAllAppointments()));
    }

    // Reschedule appointment
    @PatchMapping("/{appointmentId}")
    public ResponseEntity<ApiResponse<AppointmentResponse>>
            rescheduleAppointment(

            @PathVariable("appointmentId")
            @Positive Long appointmentId,

            @Valid @RequestBody RescheduleRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Appointment rescheduled successfully",
                appointmentService.rescheduleAppointment(
                        appointmentId, request)));
    }
}