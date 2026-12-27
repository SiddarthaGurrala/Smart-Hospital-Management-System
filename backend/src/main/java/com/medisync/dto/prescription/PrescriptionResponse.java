package com.medisync.dto.prescription;

import java.time.LocalDate;
import java.util.List;

public record PrescriptionResponse(

        Long prescriptionId,
        Long appointmentId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        String diagnosis,
        String instructions,
        LocalDate prescribedDate,
        List<MedicineResponse> medicines

) {}