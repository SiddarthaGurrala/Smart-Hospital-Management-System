package com.medisync.service.impl;

import com.medisync.dto.treatment.TreatmentResponse;
import com.medisync.entity.Treatment;
import com.medisync.repository.TreatmentRepository;
import com.medisync.service.TreatmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TreatmentServiceImpl implements TreatmentService {

    private final TreatmentRepository treatmentRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TreatmentResponse> getTreatments() {
        return treatmentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    private TreatmentResponse toResponse(Treatment t) {
        return new TreatmentResponse(
                t.getId(),
                t.getTreatmentName(),
                t.getDepartment().getId(),
                t.getDepartment().getDepartmentName(),
                t.getDescription(),
                t.getPrice()
        );
    }
}