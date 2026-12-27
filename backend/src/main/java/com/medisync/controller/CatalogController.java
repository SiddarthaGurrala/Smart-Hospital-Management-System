package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.doctor.*;
import com.medisync.dto.department.DepartmentResponse;
import com.medisync.dto.treatment.TreatmentResponse;

import com.medisync.service.*;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.FutureOrPresent;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Hospital Catalog")
public class CatalogController {

    private final DoctorService doctorService;
    private final DepartmentService departmentService;
    private final TreatmentService treatmentService;

    public CatalogController(
            DoctorService doctorService,
            DepartmentService departmentService,
            TreatmentService treatmentService) {

        this.doctorService = doctorService;
        this.departmentService = departmentService;
        this.treatmentService = treatmentService;
    }

    @GetMapping("/doctors")
    public ResponseEntity<ApiResponse<List<DoctorResponse>>>
            getDoctors(

            @RequestParam(required = false)
            @Positive Long departmentId,

            @RequestParam(required = false)
            String search) {

        return ResponseEntity.ok(ApiResponse.success(
                "Doctors retrieved successfully",
                doctorService.getDoctors(
                        departmentId, search)));
    }

    @GetMapping("/doctors/{doctorId}/slots")
    public ResponseEntity<ApiResponse<SlotResponse>>
            getAvailableSlots(

            @PathVariable("doctorId")
            @Positive Long doctorId,

            @RequestParam("date")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            @FutureOrPresent LocalDate date) {

        return ResponseEntity.ok(ApiResponse.success(
                "Available slots retrieved successfully",
                doctorService.getAvailableSlots(
                        doctorId, date)));
    }

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>>
            getDepartments() {

        return ResponseEntity.ok(ApiResponse.success(
                "Departments retrieved successfully",
                departmentService.getDepartments()));
    }

    @GetMapping("/treatments")
    public ResponseEntity<ApiResponse<List<TreatmentResponse>>>
            getTreatments() {

        return ResponseEntity.ok(ApiResponse.success(
                "Treatments retrieved successfully",
                treatmentService.getTreatments()));
    }
}