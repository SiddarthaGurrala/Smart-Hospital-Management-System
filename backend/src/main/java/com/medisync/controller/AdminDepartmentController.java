package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.department.*;
import com.medisync.service.DepartmentService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/admin/departments")
@Tag(name = "Admin Department Management")
public class AdminDepartmentController {

    private final DepartmentService departmentService;

    public AdminDepartmentController(
            DepartmentService departmentService) {

        this.departmentService = departmentService;
    }

    // Create hospital department
    @PostMapping
    public ResponseEntity<ApiResponse<DepartmentResponse>>
            createDepartment(

            @Valid @RequestBody DepartmentRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Department created successfully",
                        departmentService.createDepartment(
                                request)));
    }

    // Update department
    @PutMapping("/{departmentId}")
    public ResponseEntity<ApiResponse<DepartmentResponse>>
            updateDepartment(

            @PathVariable("departmentId")
            @Positive Long departmentId,

            @Valid @RequestBody DepartmentRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Department updated successfully",
                departmentService.updateDepartment(
                        departmentId, request)));
    }
}