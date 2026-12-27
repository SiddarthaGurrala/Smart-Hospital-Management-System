package com.medisync.dto.department;

public record DepartmentResponse(

        Long departmentId,
        String departmentName,
        String description

) {}