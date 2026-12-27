package com.medisync.controller;

import com.medisync.dto.common.ApiResponse;
import com.medisync.dto.dashboard.*;
import com.medisync.service.DashboardService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Dashboard and Analytics")
public class AdminController {

    private final DashboardService dashboardService;

    public AdminController(
            DashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    // Admin dashboard
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>>
            getDashboard() {

        return ResponseEntity.ok(ApiResponse.success(
                "Admin dashboard retrieved successfully",
                dashboardService.getAdminDashboard()));
    }

    // Hospital analytics
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AnalyticsResponse>>
            getAnalytics(

            @RequestParam("startDate")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam("endDate")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date");
        }

        return ResponseEntity.ok(ApiResponse.success(
                "Analytics retrieved successfully",
                dashboardService.getAnalytics(
                        startDate, endDate)));
    }
}