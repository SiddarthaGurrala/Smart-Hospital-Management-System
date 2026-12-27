package com.medisync.dto.schedule;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record ScheduleRequest(

        @NotNull
        @Size(max = 7)
        List<@NotNull @Valid ScheduleItem> schedules

) {}