package com.medisync.repository;

import com.medisync.entity.Payment;
import com.medisync.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByAppointmentId(Long appointmentId);

    boolean existsByAppointmentIdAndPaymentStatus(Long appointmentId, PaymentStatus status);

    List<Payment> findByAppointmentPatientIdOrderByPaymentDateDesc(Long patientId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.paymentStatus = 'PAID'")
    BigDecimal sumTotalPaidRevenue();

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.patient.id = :patientId " +
           "AND a.status NOT IN ('CANCELLED') " +
           "AND NOT EXISTS (SELECT p FROM Payment p WHERE p.appointment = a AND p.paymentStatus = 'PAID')")
    long countPendingPaymentsByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT COALESCE(SUM(a.amount), 0) FROM Appointment a WHERE a.patient.id = :patientId " +
           "AND a.status NOT IN ('CANCELLED') " +
           "AND NOT EXISTS (SELECT p FROM Payment p WHERE p.appointment = a AND p.paymentStatus = 'PAID')")
    BigDecimal sumPendingPaymentAmountByPatientId(@Param("patientId") Long patientId);
}