package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.schedule.*;
import com.medisync.security.AuthenticatedUser;
import com.medisync.service.ScheduleService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/doctor/schedule")
@Tag(name = "Doctor Schedule")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(
            ScheduleService scheduleService) {

        this.scheduleService = scheduleService;
    }

    // View working hours
    @GetMapping
    public ResponseEntity<ApiResponse<ScheduleResponse>>
            getSchedule(
            @AuthenticationPrincipal AuthenticatedUser user) {

        return ResponseEntity.ok(ApiResponse.success(
                "Schedule retrieved successfully",
                scheduleService.getSchedule(
                        user.userId())));
    }

    // Update weekly working hours
    @PutMapping
    public ResponseEntity<ApiResponse<ScheduleResponse>>
            updateSchedule(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ScheduleRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Schedule updated successfully",
                scheduleService.updateSchedule(
                        user.userId(), request)));
    }
}