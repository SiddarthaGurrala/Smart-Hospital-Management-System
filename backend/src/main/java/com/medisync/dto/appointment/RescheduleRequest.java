package com.medisync.dto.appointment;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalTime;

public record RescheduleRequest(

        @NotNull
        @Positive
        Long doctorId,

        @NotNull
        @FutureOrPresent
        LocalDate appointmentDate,

        @NotNull
        LocalTime appointmentTime,

        @NotBlank
        @Size(max = 500)
        String reason

) {}