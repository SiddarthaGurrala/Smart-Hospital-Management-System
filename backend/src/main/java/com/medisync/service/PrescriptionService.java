package com.medisync.service;

import com.medisync.dto.prescription.*;
import com.medisync.dto.patient.PatientHistoryResponse;

import java.util.List;

public interface PrescriptionService {

    PrescriptionResponse createPrescription(
            Long userId,
            PrescriptionRequest request);

    List<PrescriptionResponse> getPatientPrescriptions(
            Long userId);

    PatientHistoryResponse getPatientHistory(
            Long doctorUserId,
            Long patientId);
}