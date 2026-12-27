package com.medisync.dto.dashboard;

import java.util.List;

public record AnalyticsResponse(

        List<DepartmentVisitResponse> departmentVisits,
        List<DoctorVisitResponse> doctorVisits,
        List<DailyVisitResponse> dailyVisits

) {}