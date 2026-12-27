package com.medisync.dto.dashboard;

import java.math.BigDecimal;

public record PatientDashboardResponse(

        Long totalAppointments,
        Long upcomingAppointments,
        Long completedAppointments,
        Long totalPrescriptions,
        Long pendingPayments,
        BigDecimal pendingPaymentAmount

) {}