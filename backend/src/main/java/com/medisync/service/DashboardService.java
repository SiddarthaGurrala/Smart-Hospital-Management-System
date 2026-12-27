package com.medisync.service;

import com.medisync.dto.dashboard.*;

import java.time.LocalDate;

public interface DashboardService {

    PatientDashboardResponse getPatientDashboard(
            Long userId);

    DoctorDashboardResponse getDoctorDashboard(
            Long userId);

    AdminDashboardResponse getAdminDashboard();

    AnalyticsResponse getAnalytics(
            LocalDate startDate,
            LocalDate endDate);
}