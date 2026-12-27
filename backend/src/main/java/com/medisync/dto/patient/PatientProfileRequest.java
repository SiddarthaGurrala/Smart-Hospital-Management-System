package com.medisync.dto.patient;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PatientProfileRequest(

        @NotBlank
        @Size(min = 2, max = 100)
        String fullName,

        @NotBlank
        @Pattern(regexp = "^[0-9]{10}$")
        String phone,

        @NotBlank
        @Pattern(regexp = "MALE|FEMALE|OTHER")
        String gender,

        @NotNull
        @Past
        LocalDate dateOfBirth,

        @Size(max = 500)
        String address,

        @Pattern(
            regexp = "A\\+|A-|B\\+|B-|AB\\+|AB-|O\\+|O-",
            message = "Invalid blood group"
        )
        String bloodGroup

) {}