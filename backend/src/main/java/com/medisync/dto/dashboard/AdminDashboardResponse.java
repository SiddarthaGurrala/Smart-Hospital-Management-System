package com.medisync.dto.dashboard;

import java.math.BigDecimal;

public record AdminDashboardResponse(

        Long totalDoctors,
        Long totalPatients,
        Long totalAppointments,
        Long todayAppointments,
        Long completedAppointments,
        Long pendingLeaveRequests,
        Long totalDepartments,
        BigDecimal totalRevenue

) {}