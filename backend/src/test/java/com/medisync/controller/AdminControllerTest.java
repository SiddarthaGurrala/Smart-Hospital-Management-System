package com.medisync.controller;

import com.medisync.dto.dashboard.*;
import com.medisync.service.DashboardService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminControllerTest {

    private AdminController adminController;
    private DashboardService dashboardService;

    @BeforeEach
    void setUp() {

        dashboardService = mock(DashboardService.class);

        adminController =
                new AdminController(dashboardService);
    }

    @Test
    void shouldRetrieveAdminDashboard() {

        AdminDashboardResponse dashboard =
                new AdminDashboardResponse(
                        10L,
                        100L,
                        150L,
                        20L,
                        120L,
                        3L,
                        5L,
                        new BigDecimal("50000.00")
                );

        when(dashboardService.getAdminDashboard())
                .thenReturn(dashboard);

        var response = adminController.getDashboard();

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());
        assertEquals(dashboard, response.getBody().data());

        verify(dashboardService).getAdminDashboard();
    }

    @Test
    void shouldRetrieveAnalytics() {

        LocalDate startDate = LocalDate.of(2026, 12, 1);
        LocalDate endDate = LocalDate.of(2026, 12, 27);

        AnalyticsResponse analytics =
                new AnalyticsResponse(
                        List.of(),
                        List.of(),
                        List.of()
                );

        when(dashboardService.getAnalytics(
                startDate, endDate))
                .thenReturn(analytics);

        var response = adminController.getAnalytics(
                startDate, endDate);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().success());

        verify(dashboardService)
                .getAnalytics(startDate, endDate);
    }

    @Test
    void shouldRejectInvalidDateRange() {

        LocalDate startDate = LocalDate.of(2026, 12, 27);
        LocalDate endDate = LocalDate.of(2026, 12, 1);

        assertThrows(
                IllegalArgumentException.class,
                () -> adminController.getAnalytics(
                        startDate, endDate)
        );

        verifyNoInteractions(dashboardService);
    }
}