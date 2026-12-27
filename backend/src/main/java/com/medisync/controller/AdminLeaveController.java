package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.leave.*;
import com.medisync.service.LeaveService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/admin/leaves")
@Tag(name = "Admin Leave Management")
public class AdminLeaveController {

    private final LeaveService leaveService;

    public AdminLeaveController(
            LeaveService leaveService) {

        this.leaveService = leaveService;
    }

    // View all leave requests
    @GetMapping
    public ResponseEntity<ApiResponse<List<LeaveResponse>>>
            getAllLeaves(

            @RequestParam(required = false)
            @Pattern(
                regexp = "PENDING|APPROVED|REJECTED",
                message = "Invalid leave status"
            )
            String status) {

        return ResponseEntity.ok(ApiResponse.success(
                "Leave requests retrieved successfully",
                leaveService.getAllLeaves(status)));
    }

    // Approve or reject leave request
    @PatchMapping("/{leaveId}")
    public ResponseEntity<ApiResponse<LeaveResponse>>
            updateLeaveStatus(

            @PathVariable("leaveId")
            @Positive Long leaveId,

            @Valid @RequestBody LeaveStatusRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Leave request updated successfully",
                leaveService.updateLeaveStatus(
                        leaveId, request)));
    }
}