package com.medisync.service.impl;

import com.medisync.dto.leave.LeaveRequestDto;
import com.medisync.dto.leave.LeaveResponse;
import com.medisync.dto.leave.LeaveStatusRequest;
import com.medisync.entity.Appointment;
import com.medisync.entity.Doctor;
import com.medisync.entity.LeaveRequest;
import com.medisync.enums.AppointmentStatus;
import com.medisync.enums.LeaveStatus;
import com.medisync.exception.ConflictException;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.DoctorRepository;
import com.medisync.repository.LeaveRequestRepository;
import com.medisync.service.LeaveService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaveServiceImpl implements LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    @Override
    @Transactional
    public LeaveResponse applyLeave(Long userId, LeaveRequestDto request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));

        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }

        boolean overlapping = leaveRequestRepository.existsOverlappingLeave(
                doctor.getId(),
                List.of(LeaveStatus.PENDING, LeaveStatus.APPROVED),
                request.startDate(),
                request.endDate()
        );
        if (overlapping) {
            throw new ConflictException("Leave request overlaps with an existing pending or approved leave");
        }

        int totalDays = (int) ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1;

        LeaveRequest leave = LeaveRequest.builder()
                .doctor(doctor)
                .startDate(request.startDate())
                .endDate(request.endDate())
                .totalDays(totalDays)
                .reason(request.reason())
                .status(LeaveStatus.PENDING)
                .build();

        return toResponse(leaveRequestRepository.save(leave));
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveResponse> getDoctorLeaves(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));

        return leaveRequestRepository.findByDoctorIdOrderByStartDateDesc(doctor.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveResponse> getAllLeaves(String status) {
        List<LeaveRequest> leaves;
        if (status != null && !status.isBlank()) {
            LeaveStatus leaveStatus = LeaveStatus.valueOf(status.toUpperCase());
            leaves = leaveRequestRepository.findByStatusOrderByStartDateAsc(leaveStatus);
        } else {
            leaves = leaveRequestRepository.findAll();
        }
        return leaves.stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public LeaveResponse updateLeaveStatus(Long leaveId, LeaveStatusRequest request) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + leaveId));

        leave.setStatus(LeaveStatus.valueOf(request.status()));
        leave.setAdminRemarks(request.adminRemarks());

        return toResponse(leaveRequestRepository.save(leave));
    }

    private LeaveResponse toResponse(LeaveRequest leave) {
        List<Long> affectedIds = appointmentRepository
                .findByDoctorIdAndAppointmentDateBetweenAndStatusIn(
                        leave.getDoctor().getId(),
                        leave.getStartDate(),
                        leave.getEndDate(),
                        List.of(AppointmentStatus.BOOKED, AppointmentStatus.RESCHEDULED)
                ).stream()
                .map(Appointment::getId)
                .toList();

        return new LeaveResponse(
                leave.getId(),
                leave.getDoctor().getId(),
                leave.getDoctor().getUser().getFullName(),
                leave.getStartDate(),
                leave.getEndDate(),
                leave.getTotalDays(),
                leave.getReason(),
                leave.getStatus().name(),
                leave.getAdminRemarks(),
                affectedIds
        );
    }
}