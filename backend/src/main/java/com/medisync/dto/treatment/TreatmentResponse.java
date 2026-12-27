package com.medisync.dto.treatment;

import java.math.BigDecimal;

public record TreatmentResponse(

        Long treatmentId,
        String treatmentName,
        Long departmentId,
        String departmentName,
        String description,
        BigDecimal price

) {}