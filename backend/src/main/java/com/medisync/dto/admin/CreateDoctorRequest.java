package com.medisync.dto.admin;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateDoctorRequest(

        @NotBlank
        @Size(min = 2, max = 100)
        String fullName,

        @NotBlank
        @Email
        String email,

        @NotBlank
        @Size(min = 8, max = 72)
        String password,

        @NotBlank
        @Pattern(regexp = "^[0-9]{10}$")
        String phone,

        @NotBlank
        @Size(max = 100)
        String specialization,

        @NotNull
        @Positive
        Long departmentId,

        @NotNull
        @Min(0)
        @Max(70)
        Integer experienceYears,

        @NotNull
        @DecimalMin("0.00")
        @Digits(integer = 8, fraction = 2)
        BigDecimal consultationFee

) {}