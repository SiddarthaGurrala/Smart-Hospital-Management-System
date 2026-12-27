package com.medisync.service.impl;

import com.medisync.dto.dashboard.AdminDashboardResponse;
import com.medisync.dto.dashboard.AnalyticsResponse;
import com.medisync.dto.dashboard.DailyVisitResponse;
import com.medisync.dto.dashboard.DepartmentVisitResponse;
import com.medisync.dto.dashboard.DoctorDashboardResponse;
import com.medisync.dto.dashboard.DoctorVisitResponse;
import com.medisync.dto.dashboard.PatientDashboardResponse;
import com.medisync.entity.Appointment;
import com.medisync.entity.Doctor;
import com.medisync.entity.LeaveRequest;
import com.medisync.entity.Patient;
import com.medisync.entity.Payment;
import com.medisync.enums.AppointmentStatus;
import com.medisync.enums.LeaveStatus;
import com.medisync.enums.PaymentStatus;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.DepartmentRepository;
import com.medisync.repository.DoctorRepository;
import com.medisync.repository.LeaveRequestRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.PaymentRepository;
import com.medisync.repository.PrescriptionRepository;
import com.medisync.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private static final int ANNUAL_LEAVE_ALLOWANCE = 15;

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional(readOnly = true)
    public PatientDashboardResponse getPatientDashboard(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));

        List<Appointment> appointments = appointmentRepository
                .findByPatientIdOrderByAppointmentDateDescAppointmentTimeDesc(patient.getId());

        LocalDate today = LocalDate.now();
        long totalAppointments = appointments.size();
        long upcomingAppointments = appointments.stream()
                .filter(a -> !a.getAppointmentDate().isBefore(today))
                .filter(a -> a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.RESCHEDULED)
                .count();
        long completedAppointments = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                .count();
        long totalPrescriptions = prescriptionRepository.countByAppointmentPatientId(patient.getId());

        List<Appointment> unpaidAppointments = appointments.stream()
                .filter(a -> paymentRepository.findByAppointmentId(a.getId())
                        .map(p -> p.getPaymentStatus() != PaymentStatus.PAID)
                        .orElse(true))
                .toList();

        long pendingPayments = unpaidAppointments.size();
        BigDecimal pendingPaymentAmount = unpaidAppointments.stream()
                .map(Appointment::getAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new PatientDashboardResponse(
                totalAppointments,
                upcomingAppointments,
                completedAppointments,
                totalPrescriptions,
                pendingPayments,
                pendingPaymentAmount
        );
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorDashboardResponse getDoctorDashboard(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));

        List<Appointment> appointments = appointmentRepository
                .findByDoctorIdOrderByAppointmentDateDescAppointmentTimeDesc(doctor.getId());

        LocalDate today = LocalDate.now();
        long todayAppointments = appointments.stream()
                .filter(a -> a.getAppointmentDate().equals(today))
                .count();
        long completedAppointments = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                .count();
        long pendingAppointments = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.RESCHEDULED)
                .count();
        long totalPatients = appointments.stream()
                .map(a -> a.getPatient().getId())
                .distinct()
                .count();

        int usedLeaveDays = leaveRequestRepository.findByDoctorIdOrderByStartDateDesc(doctor.getId()).stream()
                .filter(l -> l.getStatus() == LeaveStatus.APPROVED)
                .mapToInt(l -> l.getTotalDays() != null ? l.getTotalDays() : 0)
                .sum();
        int remainingLeaves = Math.max(0, ANNUAL_LEAVE_ALLOWANCE - usedLeaveDays);

        return new DoctorDashboardResponse(
                todayAppointments,
                completedAppointments,
                pendingAppointments,
                totalPatients,
                remainingLeaves
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        List<Appointment> allAppointments = appointmentRepository.findAll();
        LocalDate today = LocalDate.now();

        long totalDoctors = doctorRepository.count();
        long totalPatients = patientRepository.count();
        long totalAppointments = allAppointments.size();
        long todayAppointments = allAppointments.stream()
                .filter(a -> a.getAppointmentDate().equals(today))
                .count();
        long completedAppointments = allAppointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                .count();
        long pendingLeaveRequests = leaveRequestRepository.findByStatusOrderByStartDateAsc(LeaveStatus.PENDING).size();
        long totalDepartments = departmentRepository.count();

        BigDecimal totalRevenue = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.PAID)
                .map(Payment::getAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminDashboardResponse(
                totalDoctors,
                totalPatients,
                totalAppointments,
                todayAppointments,
                completedAppointments,
                pendingLeaveRequests,
                totalDepartments,
                totalRevenue
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AnalyticsResponse getAnalytics(LocalDate startDate, LocalDate endDate) {
        List<Appointment> filtered = appointmentRepository.findAll().stream()
                .filter(a -> startDate == null || !a.getAppointmentDate().isBefore(startDate))
                .filter(a -> endDate == null || !a.getAppointmentDate().isAfter(endDate))
                .toList();

        Map<Long, List<Appointment>> byDept = filtered.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getDepartment().getId()));
        List<DepartmentVisitResponse> departmentVisits = byDept.entrySet().stream()
                .map(e -> new DepartmentVisitResponse(
                        e.getKey(),
                        e.getValue().get(0).getDoctor().getDepartment().getDepartmentName(),
                        (long) e.getValue().size()
                ))
                .toList();

        Map<Long, List<Appointment>> byDoctor = filtered.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getId()));
        List<DoctorVisitResponse> doctorVisits = byDoctor.entrySet().stream()
                .map(e -> new DoctorVisitResponse(
                        e.getKey(),
                        e.getValue().get(0).getDoctor().getUser().getFullName(),
                        (long) e.getValue().size()
                ))
                .toList();

        Map<LocalDate, Long> byDate = filtered.stream()
                .collect(Collectors.groupingBy(Appointment::getAppointmentDate, Collectors.counting()));
        List<DailyVisitResponse> dailyVisits = byDate.entrySet().stream()
                .sorted(Comparator.comparing(Map.Entry::getKey))
                .map(e -> new DailyVisitResponse(e.getKey(), e.getValue()))
                .toList();

        return new AnalyticsResponse(departmentVisits, doctorVisits, dailyVisits);
    }
}