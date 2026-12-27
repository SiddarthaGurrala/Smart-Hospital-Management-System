package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.patient.*;
import com.medisync.dto.dashboard.PatientDashboardResponse;
import com.medisync.dto.appointment.AppointmentResponse;
import com.medisync.dto.prescription.PrescriptionResponse;
import com.medisync.dto.payment.PaymentResponse;

import com.medisync.security.AuthenticatedUser;
import com.medisync.service.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/patient")
@Tag(name = "Patient")
public class PatientController {

    private final PatientService patientService;
    private final DashboardService dashboardService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;
    private final PaymentService paymentService;

    public PatientController(
            PatientService patientService,
            DashboardService dashboardService,
            AppointmentService appointmentService,
            PrescriptionService prescriptionService,
            PaymentService paymentService) {

        this.patientService = patientService;
        this.dashboardService = dashboardService;
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
        this.paymentService = paymentService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<PatientDashboardResponse>>
            getDashboard(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Dashboard retrieved successfully",
                dashboardService.getPatientDashboard(
                        user.userId())));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<PatientProfileResponse>>
            getProfile(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profile retrieved successfully",
                patientService.getProfile(user.userId())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<PatientProfileResponse>>
            updateProfile(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody PatientProfileRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profile updated successfully",
                patientService.updateProfile(
                        user.userId(), request)));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>>
            getAppointments(
            @AuthenticationPrincipal AuthenticatedUser user,

            @RequestParam(required = false)
            @Pattern(regexp =
                "BOOKED|COMPLETED|CANCELLED|RESCHEDULED|NO_SHOW")
            String status) {

        return ResponseEntity.ok(ApiResponse.success(
                "Appointments retrieved successfully",
                appointmentService.getPatientAppointments(
                        user.userId(), status)));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<ApiResponse<List<PrescriptionResponse>>>
            getPrescriptions(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Prescriptions retrieved successfully",
                prescriptionService.getPatientPrescriptions(
                        user.userId())));
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>>
            getPayments(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payments retrieved successfully",
                paymentService.getPatientPayments(
                        user.userId())));
    }
}