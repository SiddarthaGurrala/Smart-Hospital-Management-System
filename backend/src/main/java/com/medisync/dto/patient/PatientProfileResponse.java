package com.medisync.dto.patient;

import java.time.LocalDate;

public record PatientProfileResponse(

        Long patientId,
        Long userId,
        String fullName,
        String email,
        String phone,
        String gender,
        LocalDate dateOfBirth,
        String address,
        String bloodGroup

) {}