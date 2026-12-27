package com.medisync.dto.leave;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record LeaveRequestDto(

        @NotNull
        @FutureOrPresent
        LocalDate startDate,

        @NotNull
        @FutureOrPresent
        LocalDate endDate,

        @NotBlank
        @Size(max = 500)
        String reason

) {}