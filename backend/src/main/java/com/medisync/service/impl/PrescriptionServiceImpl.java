package com.medisync.service.impl;

import com.medisync.dto.appointment.AppointmentResponse;
import com.medisync.dto.patient.PatientHistoryResponse;
import com.medisync.dto.prescription.MedicineResponse;
import com.medisync.dto.prescription.PrescriptionRequest;
import com.medisync.dto.prescription.PrescriptionResponse;
import com.medisync.entity.Appointment;
import com.medisync.entity.Doctor;
import com.medisync.entity.Patient;
import com.medisync.entity.Payment;
import com.medisync.entity.Prescription;
import com.medisync.entity.PrescriptionItem;
import com.medisync.enums.PaymentStatus;
import com.medisync.exception.ConflictException;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.DoctorRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.PaymentRepository;
import com.medisync.repository.PrescriptionItemRepository;
import com.medisync.repository.PrescriptionRepository;
import com.medisync.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionItemRepository itemRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional
    public PrescriptionResponse createPrescription(Long userId, PrescriptionRequest request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + request.appointmentId()));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new IllegalArgumentException("You can only create prescriptions for your own appointments");
        }

        if (prescriptionRepository.existsByAppointmentId(appointment.getId())) {
            throw new ConflictException("Prescription already exists for appointment: " + appointment.getId());
        }

        Prescription prescription = Prescription.builder()
                .appointment(appointment)
                .diagnosis(request.diagnosis())
                .instructions(request.instructions())
                .prescribedDate(LocalDate.now())
                .build();

        Prescription savedPrescription = prescriptionRepository.save(prescription);

        List<PrescriptionItem> items = request.medicines().stream()
                .map(m -> PrescriptionItem.builder()
                        .prescription(savedPrescription)
                        .medicineName(m.medicineName())
                        .dosage(m.dosage())
                        .frequency(m.frequency())
                        .duration(m.duration())
                        .build())
                .toList();

        List<PrescriptionItem> savedItems = itemRepository.saveAll(items);

        return toResponse(savedPrescription, savedItems);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrescriptionResponse> getPatientPrescriptions(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user: " + userId));

        return prescriptionRepository.findByAppointmentPatientIdOrderByPrescribedDateDesc(patient.getId()).stream()
                .map(p -> toResponse(p, itemRepository.findByPrescriptionId(p.getId())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PatientHistoryResponse getPatientHistory(Long doctorUserId, Long patientId) {
        doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + doctorUserId));

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found: " + patientId));

        List<AppointmentResponse> appointments = appointmentRepository
                .findByPatientIdOrderByAppointmentDateDescAppointmentTimeDesc(patient.getId()).stream()
                .map(this::toAppointmentResponse)
                .toList();

        List<PrescriptionResponse> prescriptions = prescriptionRepository
                .findByAppointmentPatientIdOrderByPrescribedDateDesc(patient.getId()).stream()
                .map(p -> toResponse(p, itemRepository.findByPrescriptionId(p.getId())))
                .toList();

        return new PatientHistoryResponse(
                patient.getId(),
                patient.getUser().getFullName(),
                patient.getGender() != null ? patient.getGender().name() : null,
                patient.getDateOfBirth(),
                patient.getBloodGroup(),
                appointments,
                prescriptions
        );
    }

    private PrescriptionResponse toResponse(Prescription p, List<PrescriptionItem> itemList) {
        List<MedicineResponse> medicines = itemList.stream()
                .map(m -> new MedicineResponse(
                        m.getId(),
                        m.getMedicineName(),
                        m.getDosage(),
                        m.getFrequency(),
                        m.getDuration()
                ))
                .toList();

        Appointment appt = p.getAppointment();

        return new PrescriptionResponse(
                p.getId(),
                appt.getId(),
                appt.getPatient().getId(),
                appt.getPatient().getUser().getFullName(),
                appt.getDoctor().getId(),
                appt.getDoctor().getUser().getFullName(),
                p.getDiagnosis(),
                p.getInstructions(),
                p.getPrescribedDate(),
                medicines
        );
    }

    private AppointmentResponse toAppointmentResponse(Appointment a) {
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