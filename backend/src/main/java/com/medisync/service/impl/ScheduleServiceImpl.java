package com.medisync.service.impl;

import com.medisync.dto.schedule.ScheduleItem;
import com.medisync.dto.schedule.ScheduleRequest;
import com.medisync.dto.schedule.ScheduleResponse;
import com.medisync.entity.Doctor;
import com.medisync.entity.DoctorSchedule;
import com.medisync.exception.ResourceNotFoundException;
import com.medisync.repository.DoctorRepository;
import com.medisync.repository.DoctorScheduleRepository;
import com.medisync.service.ScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScheduleServiceImpl implements ScheduleService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;

    @Override
    @Transactional(readOnly = true)
    public ScheduleResponse getSchedule(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));
        return buildResponse(doctor.getId(), scheduleRepository.findByDoctorId(doctor.getId()));
    }

    @Override
    @Transactional
    public ScheduleResponse updateSchedule(Long userId, ScheduleRequest request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found for user: " + userId));

        scheduleRepository.deleteByDoctorId(doctor.getId());
        scheduleRepository.flush();

        List<DoctorSchedule> saved = request.schedules().stream().map(item -> {
            if (!item.startTime().isBefore(item.endTime())) {
                throw new IllegalArgumentException("Start time must be before end time for " + item.dayOfWeek());
            }
            return DoctorSchedule.builder()
                    .doctor(doctor)
                    .dayOfWeek(DayOfWeek.valueOf(item.dayOfWeek().toUpperCase()))
                    .startTime(item.startTime())
                    .endTime(item.endTime())
                    .slotDuration(item.slotDuration() != null ? item.slotDuration() : 30)
                    .active(item.active() != null ? item.active() : true)
                    .build();
        }).toList();

        return buildResponse(doctor.getId(), scheduleRepository.saveAll(saved));
    }

    private ScheduleResponse buildResponse(Long doctorId, List<DoctorSchedule> schedules) {
        List<ScheduleItem> items = schedules.stream()
                .map(s -> new ScheduleItem(
                        s.getDayOfWeek().name(),
                        s.getStartTime(),
                        s.getEndTime(),
                        s.getSlotDuration(),
                        s.getActive()
                ))
                .toList();
        return new ScheduleResponse(doctorId, items);
    }
}