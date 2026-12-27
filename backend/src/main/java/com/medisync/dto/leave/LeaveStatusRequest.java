package com.medisync.dto.leave;

import jakarta.validation.constraints.*;

public record LeaveStatusRequest(

        @NotBlank
        @Pattern(
            regexp = "APPROVED|REJECTED",
            message = "Status must be APPROVED or REJECTED"
        )
        String status,

        @Size(max = 500)
        String adminRemarks

) {}