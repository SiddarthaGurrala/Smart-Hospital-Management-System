package com.medisync.service;

import com.medisync.dto.leave.*;

import java.util.List;

public interface LeaveService {

    LeaveResponse applyLeave(
            Long userId,
            LeaveRequestDto request);

    List<LeaveResponse> getDoctorLeaves(Long userId);

    List<LeaveResponse> getAllLeaves(String status);

    LeaveResponse updateLeaveStatus(
            Long leaveId,
            LeaveStatusRequest request);
}