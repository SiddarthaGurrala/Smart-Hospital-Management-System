package com.medisync.service.impl;

import com.medisync.dto.payment.PaymentRequest;
import com.medisync.dto.payment.PaymentResponse;
import com.medisync.entity.Appointment;
import com.medisync.entity.Patient;
import com.medisync.entity.Payment;
import com.medisync.enums.PaymentMethod;
import com.medisync.enums.PaymentStatus;
import com.medisync.exception.ConflictException;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.PaymentRepository;
import com.medisync.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    @Override
    @Transactional
    public PaymentResponse makePayment(Long userId, PaymentRequest request) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));

        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + request.appointmentId()));

        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("You can only pay for your own appointments");
        }

        if (paymentRepository.findByAppointmentId(appointment.getId()).isPresent()) {
            throw new ConflictException("Payment already exists for appointment: " + appointment.getId());
        }

        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = Payment.builder()
                .appointment(appointment)
                .amount(appointment.getAmount())
                .paymentMethod(PaymentMethod.valueOf(request.paymentMethod().toUpperCase()))
                .paymentStatus(PaymentStatus.PAID)
                .transactionId(transactionId)
                .paymentDate(LocalDate.now())
                .build();

        return toResponse(paymentRepository.save(payment));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPatientPayments(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));

        return paymentRepository.findByAppointmentPatientIdOrderByPaymentDateDesc(patient.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
                p.getId(),
                p.getAppointment().getId(),
                p.getAmount(),
                p.getPaymentMethod() != null ? p.getPaymentMethod().name() : null,
                p.getPaymentStatus() != null ? p.getPaymentStatus().name() : null,
                p.getTransactionId(),
                p.getPaymentDate() != null ? p.getPaymentDate().atStartOfDay() : null
        );
    }
}