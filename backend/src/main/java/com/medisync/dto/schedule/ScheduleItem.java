package com.medisync.dto.schedule;

import jakarta.validation.constraints.*;
import java.time.LocalTime;
import com.fasterxml.jackson.annotation.JsonFormat;

public record ScheduleItem(

        @NotBlank
        @Pattern(
            regexp = "MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY"
        )
        String dayOfWeek,

        @NotNull
        @JsonFormat(pattern = "HH:mm")
        LocalTime startTime,

        @NotNull
        @JsonFormat(pattern = "HH:mm")
        LocalTime endTime,

        @NotNull
        @Min(5)
        @Max(120)
        Integer slotDuration,

        @NotNull
        Boolean active

) {}