package com.medisync.repository;

import com.medisync.entity.Patient;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PatientRepository
        extends JpaRepository<Patient, Long> {

    Optional<Patient> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);

    Optional<Patient> findByUserId(Long userId);
}