package com.medisync.dto.dashboard;

public record DoctorDashboardResponse(

        Long todayAppointments,
        Long completedAppointments,
        Long pendingAppointments,
        Long totalPatients,
        Integer remainingLeaves

) {}