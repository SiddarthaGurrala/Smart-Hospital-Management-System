package com.medisync.dto.prescription;

import jakarta.validation.constraints.*;

public record MedicineRequest(

        @NotBlank
        @Size(max = 150)
        String medicineName,

        @NotBlank
        @Size(max = 100)
        String dosage,

        @NotBlank
        @Size(max = 100)
        String frequency,

        @NotBlank
        @Size(max = 100)
        String duration

) {}