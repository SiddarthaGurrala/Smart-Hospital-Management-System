package com.medisync.service;

import com.medisync.dto.patient.*;

public interface PatientService {

    PatientProfileResponse getProfile(Long userId);

    PatientProfileResponse updateProfile(
            Long userId,
            PatientProfileRequest request);
}