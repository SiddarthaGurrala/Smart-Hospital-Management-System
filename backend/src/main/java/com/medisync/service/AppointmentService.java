package com.medisync.service;

import com.medisync.dto.appointment.*;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentService {

    AppointmentResponse bookAppointment(
            Long userId,
            AppointmentRequest request);

    List<AppointmentResponse> getPatientAppointments(
            Long userId,
            String status);

    List<AppointmentResponse> getDoctorAppointments(
            Long userId,
            LocalDate date);

    List<AppointmentResponse> getAllAppointments();

    AppointmentResponse rescheduleAppointment(
            Long appointmentId,
            RescheduleRequest request);

    AppointmentResponse updateAppointmentStatus(
            Long userId,
            Long appointmentId,
            AppointmentStatusRequest request);
}