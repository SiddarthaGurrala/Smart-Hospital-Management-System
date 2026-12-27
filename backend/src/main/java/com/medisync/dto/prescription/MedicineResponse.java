package com.medisync.dto.prescription;

public record MedicineResponse(

        Long medicineId,
        String medicineName,
        String dosage,
        String frequency,
        String duration

) {}