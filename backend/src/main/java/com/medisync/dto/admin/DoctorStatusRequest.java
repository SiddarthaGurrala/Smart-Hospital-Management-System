package com.medisync.dto.admin;

import jakarta.validation.constraints.*;

public record DoctorStatusRequest(

        @NotBlank
        @Pattern(
            regexp = "ACTIVE|INACTIVE",
            message = "Status must be ACTIVE or INACTIVE"
        )
        String status

) {}