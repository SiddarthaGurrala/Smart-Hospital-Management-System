package com.medisync.dto.appointment;

import jakarta.validation.constraints.*;

public record AppointmentStatusRequest(

        @NotBlank
        @Pattern(
            regexp = "COMPLETED|NO_SHOW",
            message = "Invalid appointment status"
        )
        String status

) {}