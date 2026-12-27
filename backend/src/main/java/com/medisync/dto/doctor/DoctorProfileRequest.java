package com.medisync.dto.doctor;

import jakarta.validation.constraints.*;

public record DoctorProfileRequest(

        @NotBlank
        @Size(min = 2, max = 100)
        String fullName,

        @NotBlank
        @Pattern(
            regexp = "^[0-9]{10}$",
            message = "Invalid phone number"
        )
        String phone

) {}