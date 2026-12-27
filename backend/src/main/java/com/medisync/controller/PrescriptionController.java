package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.prescription.*;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.PrescriptionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/doctor/prescriptions")
@Tag(name = "Doctor Prescriptions")
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    public PrescriptionController(
            PrescriptionService prescriptionService) {

        this.prescriptionService = prescriptionService;
    }

    // Create patient prescription
    @PostMapping
    public ResponseEntity<ApiResponse<PrescriptionResponse>>
            createPrescription(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody PrescriptionRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Prescription created successfully",
                        prescriptionService.createPrescription(
                                user.userId(), request)));
    }
}