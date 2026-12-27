package com.medisync.service;

import com.medisync.dto.payment.*;

import java.util.List;

public interface PaymentService {

    PaymentResponse makePayment(
            Long userId,
            PaymentRequest request);

    List<PaymentResponse> getPatientPayments(
            Long userId);
}