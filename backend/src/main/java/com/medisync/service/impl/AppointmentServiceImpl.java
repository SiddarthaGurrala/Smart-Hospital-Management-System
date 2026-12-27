package com.medisync.service.impl;

import com.medisync.dto.appointment.AppointmentRequest;
import com.medisync.dto.appointment.AppointmentResponse;
import com.medisync.dto.appointment.AppointmentStatusRequest;
import com.medisync.dto.appointment.RescheduleRequest;
import com.medisync.entity.Appointment;
import com.medisync.entity.Doctor;
import com.medisync.entity.DoctorSchedule;
import com.medisync.entity.Patient;
import com.medisync.entity.Payment;
import com.medisync.entity.Treatment;
import com.medisync.enums.AppointmentStatus;
import com.medisync.enums.DoctorStatus;
import com.medisync.enums.LeaveStatus;
import com.medisync.enums.PaymentStatus;
import com.medisync.exception.ConflictException;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.DoctorRepository;
import com.medisync.repository.DoctorScheduleRepository;
import com.medisync.repository.LeaveRequestRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.PaymentRepository;
import com.medisync.repository.TreatmentRepository;
import com.medisync.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final TreatmentRepository treatmentRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional
    public AppointmentResponse bookAppointment(Long userId, AppointmentRequest request) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));
        Doctor doctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + request.doctorId()));
        Treatment treatment = treatmentRepository.findById(request.treatmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Treatment not found: " + request.treatmentId()));

        validateSlotAvailability(doctor, request.appointmentDate(), request.appointmentTime());

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .treatment(treatment)
                .appointmentDate(request.appointmentDate())
                .appointmentTime(request.appointmentTime())
                .reason(request.reason())
                .status(AppointmentStatus.BOOKED)
                .amount(treatment.getPrice())
                .build();

        return toResponse(appointmentRepository.save(appointment));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getPatientAppointments(Long userId, String status) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));

        List<Appointment> appointments;
        if (status != null && !status.isBlank()) {
            AppointmentStatus apptStatus = AppointmentStatus.valueOf(status.toUpperCase());
            appointments = appointmentRepository
                    .findByPatientIdAndStatusOrderByAppointmentDateDescAppointmentTimeDesc(patient.getId(), apptStatus);
        } else {
            appointments = appointmentRepository
                    .findByPatientIdOrderByAppointmentDateDescAppointmentTimeDesc(patient.getId());
        }

        return appointments.stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDoctorAppointments(Long userId, LocalDate date) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));

        List<Appointment> appointments;
        if (date != null) {
            appointments = appointmentRepository
                    .findByDoctorIdAndAppointmentDateOrderByAppointmentTimeAsc(doctor.getId(), date);
        } else {
            appointments = appointmentRepository
                    .findByDoctorIdOrderByAppointmentDateDescAppointmentTimeDesc(doctor.getId());
        }

        return appointments.stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public AppointmentResponse rescheduleAppointment(Long appointmentId, RescheduleRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + appointmentId));
        Doctor newDoctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + request.doctorId()));

        validateSlotAvailability(newDoctor, request.appointmentDate(), request.appointmentTime());

        appointment.setDoctor(newDoctor);
        appointment.setAppointmentDate(request.appointmentDate());
        appointment.setAppointmentTime(request.appointmentTime());
        appointment.setRescheduleReason(request.reason());
        appointment.setStatus(AppointmentStatus.RESCHEDULED);

        return toResponse(appointmentRepository.save(appointment));
    }

    @Override
    @Transactional
    public AppointmentResponse updateAppointmentStatus(Long userId, Long appointmentId, AppointmentStatusRequest request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + appointmentId));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new IllegalArgumentException("You can only update status for your own appointments");
        }

        appointment.setStatus(AppointmentStatus.valueOf(request.status()));
        return toResponse(appointmentRepository.save(appointment));
    }

    private void validateSlotAvailability(Doctor doctor, LocalDate date, LocalTime time) {
        if (doctor.getStatus() != DoctorStatus.ACTIVE) {
            throw new IllegalArgumentException("Doctor is not currently active");
        }

        boolean onLeave = leaveRequestRepository
                .existsByDoctorIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        doctor.getId(), LeaveStatus.APPROVED, date, date);
        if (onLeave) {
            throw new ConflictException("Doctor is on approved leave on " + date);
        }

        DoctorSchedule schedule = scheduleRepository
                .findByDoctorIdAndDayOfWeek(doctor.getId(), date.getDayOfWeek())
                .filter(s -> Boolean.TRUE.equals(s.getActive()))
                .orElseThrow(() -> new ConflictException("Doctor is not available on " + date.getDayOfWeek()));

        if (time.isBefore(schedule.getStartTime()) || !time.isBefore(schedule.getEndTime())) {
            throw new ConflictException("Selected time is outside the doctor's schedule");
        }

        boolean alreadyBooked = appointmentRepository
                .existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
                        doctor.getId(),
                        date,
                        time,
                        List.of(AppointmentStatus.BOOKED, AppointmentStatus.RESCHEDULED));
        if (alreadyBooked) {
            throw new ConflictException("Selected slot is already booked");
        }
    }

    private AppointmentResponse toResponse(Appointment a) {
        String paymentStatus = paymentRepository.findByAppointmentId(a.getId())
                .map(Payment::getPaymentStatus)
                .map(PaymentStatus::name)
                .orElse(PaymentStatus.PENDING.name());

        return new AppointmentResponse(
                a.getId(),
                a.getPatient().getId(),
                a.getPatient().getUser().getFullName(),
                a.getDoctor().getId(),
                a.getDoctor().getUser().getFullName(),
                a.getTreatment().getId(),
                a.getTreatment().getTreatmentName(),
                a.getAppointmentDate(),
                a.getAppointmentTime(),
                a.getReason(),
                a.getStatus().name(),
                a.getAmount(),
                paymentStatus,
                a.getRescheduleReason()
        );
    }
}