package com.medisync.service;

import com.medisync.dto.schedule.*;

public interface ScheduleService {

    ScheduleResponse getSchedule(Long userId);

    ScheduleResponse updateSchedule(
            Long userId,
            ScheduleRequest request);
}