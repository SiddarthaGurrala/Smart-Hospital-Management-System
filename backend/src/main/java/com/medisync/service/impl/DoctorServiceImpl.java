package com.medisync.service.impl;

import com.medisync.dto.admin.CreateDoctorRequest;
import com.medisync.dto.admin.DoctorStatusRequest;
import com.medisync.dto.admin.UpdateDoctorRequest;
import com.medisync.dto.doctor.DoctorProfileRequest;
import com.medisync.dto.doctor.DoctorProfileResponse;
import com.medisync.dto.doctor.DoctorResponse;
import com.medisync.dto.doctor.SlotResponse;
import com.medisync.entity.Appointment;
import com.medisync.entity.Department;
import com.medisync.entity.Doctor;
import com.medisync.entity.DoctorSchedule;
import com.medisync.entity.User;
import com.medisync.enums.AppointmentStatus;
import com.medisync.enums.DoctorStatus;
import com.medisync.enums.LeaveStatus;
import com.medisync.enums.Role;
import com.medisync.exception.ConflictException;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.*;
import com.medisync.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctors(Long departmentId, String search) {
        return doctorRepository.findAll().stream()
                .filter(d -> d.getStatus() == DoctorStatus.ACTIVE)
                .filter(d -> departmentId == null || d.getDepartment().getId().equals(departmentId))
                .filter(d -> search == null || search.isBlank()
                        || d.getUser().getFullName().toLowerCase().contains(search.toLowerCase())
                        || d.getSpecialization().toLowerCase().contains(search.toLowerCase()))
                .map(this::toDoctorResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<DoctorProfileResponse> getAllDoctors() {
        return doctorRepository.findAll().stream()
                .map(this::toProfileResponse)
                .toList();
    }

    @Override
    @Transactional
    public DoctorProfileResponse createDoctor(CreateDoctorRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ConflictException("Email already registered: " + request.email());
        }
        Department dept = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.departmentId()));

        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .phone(request.phone())
                .role(Role.DOCTOR)
                .active(true)
                .build();
        user = userRepository.save(user);

        Doctor doctor = Doctor.builder()
                .user(user)
                .department(dept)
                .specialization(request.specialization())
                .experienceYears(request.experienceYears())
                .consultationFee(request.consultationFee())
                .status(DoctorStatus.ACTIVE)
                .build();
        return toProfileResponse(doctorRepository.save(doctor));
    }

    @Override
    @Transactional
    public DoctorProfileResponse updateDoctor(Long doctorId, UpdateDoctorRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + doctorId));
        Department dept = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.departmentId()));

        User user = doctor.getUser();
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        userRepository.save(user);

        doctor.setDepartment(dept);
        doctor.setSpecialization(request.specialization());
        doctor.setExperienceYears(request.experienceYears());
        doctor.setConsultationFee(request.consultationFee());
        return toProfileResponse(doctorRepository.save(doctor));
    }

    @Override
    @Transactional
    public DoctorProfileResponse updateDoctorStatus(Long doctorId, DoctorStatusRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + doctorId));
        DoctorStatus newStatus = DoctorStatus.valueOf(request.status());
        doctor.setStatus(newStatus);
        User user = doctor.getUser();
        user.setActive(newStatus == DoctorStatus.ACTIVE);
        userRepository.save(user);
        return toProfileResponse(doctorRepository.save(doctor));
    }

    @Override
    @Transactional(readOnly = true)
    public SlotResponse getAvailableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + doctorId));

        if (doctor.getStatus() != DoctorStatus.ACTIVE || date.isBefore(LocalDate.now())) {
            return new SlotResponse(doctorId, date, List.of());
        }

        boolean onLeave = leaveRequestRepository
                .existsByDoctorIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        doctorId, LeaveStatus.APPROVED, date, date);
        if (onLeave) {
            return new SlotResponse(doctorId, date, List.of());
        }

        DoctorSchedule schedule = scheduleRepository
                .findByDoctorIdAndDayOfWeek(doctorId, date.getDayOfWeek())
                .filter(s -> Boolean.TRUE.equals(s.getActive()))
                .orElse(null);
        if (schedule == null) {
            return new SlotResponse(doctorId, date, List.of());
        }

        Set<LocalTime> bookedTimes = appointmentRepository
                .findByDoctorIdAndAppointmentDateOrderByAppointmentTimeAsc(doctorId, date).stream()
                .filter(a -> a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.RESCHEDULED)
                .map(Appointment::getAppointmentTime)
                .collect(Collectors.toSet());

        List<LocalTime> slots = new ArrayList<>();
        int duration = schedule.getSlotDuration() != null ? schedule.getSlotDuration() : 30;
        LocalTime cursor = schedule.getStartTime();
        while (!cursor.plusMinutes(duration).isAfter(schedule.getEndTime())) {
            if (!bookedTimes.contains(cursor)) {
                slots.add(cursor);
            }
            cursor = cursor.plusMinutes(duration);
        }

        return new SlotResponse(doctorId, date, slots);
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorProfileResponse getProfile(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));
        return toProfileResponse(doctor);
    }

    @Override
    @Transactional
    public DoctorProfileResponse updateProfile(Long userId, DoctorProfileRequest request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));
        User user = doctor.getUser();
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        userRepository.save(user);
        return toProfileResponse(doctor);
    }

    private DoctorResponse toDoctorResponse(Doctor d) {
        return new DoctorResponse(
                d.getId(),
                d.getUser().getFullName(),
                d.getSpecialization(),
                d.getDepartment().getId(),
                d.getDepartment().getDepartmentName(),
                d.getExperienceYears(),
                d.getConsultationFee(),
                d.getStatus().name()
        );
    }

    private DoctorProfileResponse toProfileResponse(Doctor d) {
        return new DoctorProfileResponse(
                d.getId(),
                d.getUser().getId(),
                d.getUser().getFullName(),
                d.getUser().getEmail(),
                d.getUser().getPhone(),
                d.getSpecialization(),
                d.getDepartment().getId(),
                d.getDepartment().getDepartmentName(),
                d.getExperienceYears(),
                d.getConsultationFee(),
                d.getStatus().name(),
                d.getUser().getRole().name()
        );
    }
}