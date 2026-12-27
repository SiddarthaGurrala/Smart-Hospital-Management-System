package com.medisync.dto.patient;

import com.medisync.dto.appointment.AppointmentResponse;
import com.medisync.dto.prescription.PrescriptionResponse;

import java.time.LocalDate;
import java.util.List;

public record PatientHistoryResponse(

        Long patientId,
        String patientName,
        String gender,
        LocalDate dateOfBirth,
        String bloodGroup,
        List<AppointmentResponse> appointments,
        List<PrescriptionResponse> prescriptions

) {}