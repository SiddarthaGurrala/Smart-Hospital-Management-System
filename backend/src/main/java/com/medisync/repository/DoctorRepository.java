package com.medisync.repository;

import com.medisync.entity.Doctor;
import com.medisync.enums.DoctorStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository
        extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);

    Optional<Doctor> findByUserId(Long userId);

    List<Doctor> findByStatus(DoctorStatus status);

    List<Doctor> findByDepartment_Id(Long departmentId);

    List<Doctor> findByDepartment_IdAndStatus(
            Long departmentId,
            DoctorStatus status
    );

    long countByStatus(DoctorStatus status);
}