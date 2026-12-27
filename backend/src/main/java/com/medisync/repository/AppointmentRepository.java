package com.medisync.repository;

import com.medisync.entity.Appointment;
import com.medisync.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
            Long doctorId, LocalDate appointmentDate, LocalTime appointmentTime, AppointmentStatus excludedStatus);

    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
            Long doctorId, LocalDate appointmentDate, LocalTime appointmentTime, List<AppointmentStatus> statuses);

    List<Appointment> findByPatientIdOrderByAppointmentDateDescAppointmentTimeDesc(Long patientId);

    List<Appointment> findByPatientIdAndStatusOrderByAppointmentDateDescAppointmentTimeDesc(
            Long patientId, AppointmentStatus status);

    List<Appointment> findByDoctorIdOrderByAppointmentDateDescAppointmentTimeDesc(Long doctorId);

    List<Appointment> findByDoctorIdAndAppointmentDateOrderByAppointmentTimeAsc(
            Long doctorId, LocalDate appointmentDate);

    List<Appointment> findByDoctorIdAndAppointmentDateBetweenAndStatusIn(
            Long doctorId, LocalDate startDate, LocalDate endDate, List<AppointmentStatus> statuses);

    boolean existsByDoctorIdAndPatientId(Long doctorId, Long patientId);

    long countByPatientId(Long patientId);
    long countByPatientIdAndStatus(Long patientId, AppointmentStatus status);
    long countByPatientIdAndStatusIn(Long patientId, List<AppointmentStatus> statuses);

    long countByDoctorIdAndAppointmentDate(Long doctorId, LocalDate date);
    long countByDoctorIdAndStatus(Long doctorId, AppointmentStatus status);
    long countByDoctorIdAndStatusIn(Long doctorId, List<AppointmentStatus> statuses);

    @Query("SELECT COUNT(DISTINCT a.patient.id) FROM Appointment a WHERE a.doctor.id = :doctorId")
    long countDistinctPatientsByDoctorId(@Param("doctorId") Long doctorId);

    long countByAppointmentDate(LocalDate date);
    long countByStatus(AppointmentStatus status);

    @Query("SELECT a.doctor.department.id, a.doctor.department.departmentName, COUNT(a) " +
           "FROM Appointment a " +
           "WHERE a.status = 'COMPLETED' AND a.appointmentDate BETWEEN :startDate AND :endDate " +
           "GROUP BY a.doctor.department.id, a.doctor.department.departmentName")
    List<Object[]> countDepartmentVisits(@Param("startDate") LocalDate startDate,
                                         @Param("endDate") LocalDate endDate);

    @Query("SELECT a.doctor.id, a.doctor.user.fullName, COUNT(a) " +
           "FROM Appointment a " +
           "WHERE a.status = 'COMPLETED' AND a.appointmentDate BETWEEN :startDate AND :endDate " +
           "GROUP BY a.doctor.id, a.doctor.user.fullName")
    List<Object[]> countDoctorVisits(@Param("startDate") LocalDate startDate,
                                     @Param("endDate") LocalDate endDate);

    @Query("SELECT a.appointmentDate, COUNT(a) " +
           "FROM Appointment a " +
           "WHERE a.status = 'COMPLETED' AND a.appointmentDate BETWEEN :startDate AND :endDate " +
           "GROUP BY a.appointmentDate ORDER BY a.appointmentDate ASC")
    List<Object[]> countDailyVisits(@Param("startDate") LocalDate startDate,
                                    @Param("endDate") LocalDate endDate);
}
