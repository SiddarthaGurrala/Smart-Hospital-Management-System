package com.medisync.repository;

import com.medisync.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    Optional<Prescription> findByAppointmentId(Long appointmentId);
    boolean existsByAppointmentId(Long appointmentId);
    List<Prescription> findByAppointmentPatientIdOrderByPrescribedDateDesc(Long patientId);
    long countByAppointmentPatientId(Long patientId);
}