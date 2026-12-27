package com.medisync.dto.dashboard;

public record DepartmentVisitResponse(

        Long departmentId,
        String departmentName,
        Long visits

) {}