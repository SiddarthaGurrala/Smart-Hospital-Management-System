package com.medisync.service.impl;

import com.medisync.dto.patient.PatientProfileRequest;
import com.medisync.dto.patient.PatientProfileResponse;
import com.medisync.entity.Patient;
import com.medisync.entity.User;
import com.medisync.enums.Gender;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.UserRepository;
import com.medisync.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public PatientProfileResponse getProfile(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found for user: " + userId));
        return toResponse(patient);
    }

    @Override
    @Transactional
    public PatientProfileResponse updateProfile(Long userId, PatientProfileRequest request) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found for user: " + userId));

        User user = patient.getUser();
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        userRepository.save(user);

        patient.setGender(Gender.valueOf(request.gender()));
        patient.setDateOfBirth(request.dateOfBirth());
        patient.setAddress(request.address());
        patient.setBloodGroup(request.bloodGroup());
        return toResponse(patientRepository.save(patient));
    }

    private PatientProfileResponse toResponse(Patient p) {
        return new PatientProfileResponse(
                p.getId(),
                p.getUser().getId(),
                p.getUser().getFullName(),
                p.getUser().getEmail(),
                p.getUser().getPhone(),
                p.getGender() != null ? p.getGender().name() : null,
                p.getDateOfBirth(),
                p.getAddress(),
                p.getBloodGroup()
        );
    }
}