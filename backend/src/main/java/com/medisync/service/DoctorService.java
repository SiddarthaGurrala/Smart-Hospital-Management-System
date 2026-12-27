package com.medisync.service;

import com.medisync.dto.doctor.*;
import com.medisync.dto.admin.*;

import java.time.LocalDate;
import java.util.List;

public interface DoctorService {

    List<DoctorResponse> getDoctors(
            Long departmentId,
            String search);

    List<DoctorProfileResponse> getAllDoctors();

    DoctorProfileResponse createDoctor(
            CreateDoctorRequest request);

    DoctorProfileResponse updateDoctor(
            Long doctorId,
            UpdateDoctorRequest request);

    DoctorProfileResponse updateDoctorStatus(
            Long doctorId,
            DoctorStatusRequest request);

    SlotResponse getAvailableSlots(
            Long doctorId,
            LocalDate date);

    DoctorProfileResponse getProfile(Long userId);

    DoctorProfileResponse updateProfile(
            Long userId,
            DoctorProfileRequest request);
}