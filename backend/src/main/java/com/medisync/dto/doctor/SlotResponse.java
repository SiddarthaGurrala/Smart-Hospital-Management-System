package com.medisync.dto.doctor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonFormat;

public record SlotResponse(

        Long doctorId,
        LocalDate date,

        @JsonFormat(pattern = "HH:mm")
        List<LocalTime> availableSlots

) {}