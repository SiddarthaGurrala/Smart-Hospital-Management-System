package com.medisync.dto.leave;

import java.time.LocalDate;
import java.util.List;

public record LeaveResponse(

        Long leaveId,
        Long doctorId,
        String doctorName,
        LocalDate startDate,
        LocalDate endDate,
        Integer totalDays,
        String reason,
        String status,
        String adminRemarks,
        List<Long> affectedAppointmentIds

) {}