package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.leave.*;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.LeaveService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/leaves")
@Tag(name = "Doctor Leave Management")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    // Apply for leave
    @PostMapping
    public ResponseEntity<ApiResponse<LeaveResponse>>
            applyLeave(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody LeaveRequestDto request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Leave application submitted successfully",
                        leaveService.applyLeave(
                                user.userId(), request)));
    }

    // View leave history
    @GetMapping
    public ResponseEntity<ApiResponse<List<LeaveResponse>>>
            getLeaves(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Leave history retrieved successfully",
                leaveService.getDoctorLeaves(
                        user.userId())));
    }
}