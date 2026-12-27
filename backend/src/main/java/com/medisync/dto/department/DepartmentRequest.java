package com.medisync.dto.department;

import jakarta.validation.constraints.*;

public record DepartmentRequest(

        @NotBlank
        @Size(min = 2, max = 100)
        String departmentName,

        @Size(max = 500)
        String description

) {}