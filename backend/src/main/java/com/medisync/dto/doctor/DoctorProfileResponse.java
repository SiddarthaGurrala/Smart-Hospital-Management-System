package com.medisync.dto.doctor;

import java.math.BigDecimal;

public record DoctorProfileResponse(

        Long doctorId,
        Long userId,
        String fullName,
        String email,
        String phone,
        String specialization,
        Long departmentId,
        String departmentName,
        Integer experienceYears,
        BigDecimal consultationFee,
        String status,
        String role

) {}