package com.medisync.dto.doctor;

import java.math.BigDecimal;

public record DoctorResponse(

        Long doctorId,
        String fullName,
        String specialization,
        Long departmentId,
        String departmentName,
        Integer experienceYears,
        BigDecimal consultationFee,
        String status

) {}