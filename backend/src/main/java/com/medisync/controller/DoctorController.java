package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.doctor.*;
import com.medisync.dto.appointment.*;
import com.medisync.dto.dashboard.DoctorDashboardResponse;
import com.medisync.dto.patient.PatientHistoryResponse;

import com.medisync.security.AuthenticatedUser;
import com.medisync.service.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@Tag(name = "Doctor")
public class DoctorController {

    private final DoctorService doctorService;
    private final DashboardService dashboardService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;

    public DoctorController(
            DoctorService doctorService,
            DashboardService dashboardService,
            AppointmentService appointmentService,
            PrescriptionService prescriptionService) {

        this.doctorService = doctorService;
        this.dashboardService = dashboardService;
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
    }

    // Doctor dashboard
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DoctorDashboardResponse>>
            getDashboard(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Dashboard retrieved successfully",
                dashboardService.getDoctorDashboard(
                        user.userId())));
    }

    // Doctor profile
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<DoctorProfileResponse>>
            getProfile(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profile retrieved successfully",
                doctorService.getProfile(user.userId())));
    }

    // Update doctor profile
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<DoctorProfileResponse>>
            updateProfile(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody DoctorProfileRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profile updated successfully",
                doctorService.updateProfile(
                        user.userId(), request)));
    }

    // View appointments
    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>>
            getAppointments(
            @AuthenticationPrincipal AuthenticatedUser user,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return ResponseEntity.ok(ApiResponse.success(
                "Appointments retrieved successfully",
                appointmentService.getDoctorAppointments(
                        user.userId(), date)));
    }

    // Update appointment status
    @PatchMapping("/appointments/{appointmentId}/status")
    public ResponseEntity<ApiResponse<AppointmentResponse>>
            updateAppointmentStatus(

            @AuthenticationPrincipal AuthenticatedUser user,

            @PathVariable("appointmentId")
            @Positive Long appointmentId,

            @Valid @RequestBody AppointmentStatusRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Appointment status updated successfully",
                appointmentService.updateAppointmentStatus(
                        user.userId(),
                        appointmentId,
                        request)));
    }

    // View patient medical history
    @GetMapping("/patients/{patientId}/history")
    public ResponseEntity<ApiResponse<PatientHistoryResponse>>
            getPatientHistory(

            @AuthenticationPrincipal AuthenticatedUser user,

            @PathVariable("patientId")
            @Positive Long patientId) {

        return ResponseEntity.ok(ApiResponse.success(
                "Patient history retrieved successfully",
                prescriptionService.getPatientHistory(
                        user.userId(), patientId)));
    }
}