package com.medisync.dto.dashboard;

public record DoctorVisitResponse(

        Long doctorId,
        String doctorName,
        Long visits

) {}