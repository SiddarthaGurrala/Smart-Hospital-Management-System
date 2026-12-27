package com.medisync.dto.dashboard;

import java.time.LocalDate;

public record DailyVisitResponse(

        LocalDate date,
        Long visits

) {}