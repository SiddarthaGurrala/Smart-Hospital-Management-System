package com.medisync.dto.appointment;

import java.time.LocalDate;
import java.time.LocalTime;
import java.math.BigDecimal;
import com.fasterxml.jackson.annotation.JsonFormat;

public record AppointmentResponse(

        Long appointmentId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        Long treatmentId,
        String treatmentName,
        LocalDate appointmentDate,

        @JsonFormat(pattern = "HH:mm")
        LocalTime appointmentTime,

        String reason,
        String status,
        BigDecimal amount,
        String paymentStatus,
        String rescheduleReason

) {}