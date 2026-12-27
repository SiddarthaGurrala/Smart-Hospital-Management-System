package com.medisync.service;

import com.medisync.dto.treatment.TreatmentResponse;

import java.util.List;

public interface TreatmentService {

    List<TreatmentResponse> getTreatments();
}