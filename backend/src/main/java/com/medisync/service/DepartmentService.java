package com.medisync.service;

import com.medisync.dto.department.*;

import java.util.List;

public interface DepartmentService {

    List<DepartmentResponse> getDepartments();

    DepartmentResponse createDepartment(
            DepartmentRequest request);

    DepartmentResponse updateDepartment(
            Long departmentId,
            DepartmentRequest request);
}