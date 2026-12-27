package com.medisync.dto.auth;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record RegisterRequest(

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72,
              message = "Password must contain 8 to 72 characters")
        String password,

        @NotBlank(message = "Phone number is required")
        @Pattern(
            regexp = "^[0-9]{10}$",
            message = "Phone number must contain 10 digits"
        )
        String phone,

        @NotBlank(message = "Gender is required")
        @Pattern(
            regexp = "MALE|FEMALE|OTHER",
            message = "Invalid gender"
        )
        String gender,

        @NotNull(message = "Date of birth is required")
        @Past(message = "Date of birth must be in the past")
        LocalDate dateOfBirth

) {}