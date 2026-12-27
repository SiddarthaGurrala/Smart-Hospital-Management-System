package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.admin.*;
import com.medisync.dto.doctor.DoctorProfileResponse;
import com.medisync.service.DoctorService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/admin/doctors")
@Tag(name = "Admin Doctor Management")
public class AdminDoctorController {

    private final DoctorService doctorService;

    public AdminDoctorController(
            DoctorService doctorService) {

        this.doctorService = doctorService;
    }

    // View all doctors
    @GetMapping
    public ResponseEntity<ApiResponse<List<DoctorProfileResponse>>>
            getAllDoctors() {

        return ResponseEntity.ok(ApiResponse.success(
                "Doctors retrieved successfully",
                doctorService.getAllDoctors()));
    }

    // Create doctor account
    @PostMapping
    public ResponseEntity<ApiResponse<DoctorProfileResponse>>
            createDoctor(
            @Valid @RequestBody CreateDoctorRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Doctor created successfully",
                        doctorService.createDoctor(request)));
    }

    // Update doctor details
    @PutMapping("/{doctorId}")
    public ResponseEntity<ApiResponse<DoctorProfileResponse>>
            updateDoctor(

            @PathVariable("doctorId")
            @Positive Long doctorId,

            @Valid @RequestBody UpdateDoctorRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Doctor updated successfully",
                doctorService.updateDoctor(
                        doctorId, request)));
    }

    // Activate or deactivate doctor
    @PatchMapping("/{doctorId}/status")
    public ResponseEntity<ApiResponse<DoctorProfileResponse>>
            updateDoctorStatus(

            @PathVariable("doctorId")
            @Positive Long doctorId,

            @Valid @RequestBody DoctorStatusRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Doctor status updated successfully",
                doctorService.updateDoctorStatus(
                        doctorId, request)));
    }
}