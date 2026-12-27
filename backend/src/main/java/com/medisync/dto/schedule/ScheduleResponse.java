package com.medisync.dto.schedule;

import java.util.List;

public record ScheduleResponse(

        Long doctorId,
        List<ScheduleItem> schedules

) {}