package com.medisync.repository;

import com.medisync.entity.LeaveRequest;
import com.medisync.enums.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByDoctorIdOrderByStartDateDesc(Long doctorId);

    List<LeaveRequest> findByStatusOrderByStartDateAsc(LeaveStatus status);

    List<LeaveRequest> findByDoctorIdAndStatus(Long doctorId, LeaveStatus status);

    boolean existsByDoctorIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long doctorId, LeaveStatus status, LocalDate date1, LocalDate date2);

    @Query("SELECT COUNT(l) > 0 FROM LeaveRequest l " +
           "WHERE l.doctor.id = :doctorId AND l.status IN :statuses " +
           "AND l.startDate <= :endDate AND l.endDate >= :startDate")
    boolean existsOverlappingLeave(@Param("doctorId") Long doctorId,
                                   @Param("statuses") List<LeaveStatus> statuses,
                                   @Param("startDate") LocalDate startDate,
                                   @Param("endDate") LocalDate endDate);

    long countByStatus(LeaveStatus status);
}