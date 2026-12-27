package com.medisync.dto.prescription;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record PrescriptionRequest(

        @NotNull
        @Positive
        Long appointmentId,

        @NotBlank
        @Size(max = 1000)
        String diagnosis,

        @Size(max = 2000)
        String instructions,

        @NotEmpty
        @Size(max = 50)
        List<@NotNull @Valid MedicineRequest> medicines

) {}