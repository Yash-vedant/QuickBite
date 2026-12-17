package com.quickbite.analytics.controller;

import com.quickbite.analytics.dto.DashboardAnalyticsResponse;
import com.quickbite.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardAnalyticsResponse>
    getDashboardAnalytics() {

        return ResponseEntity.ok(
                analyticsService.getDashboardAnalytics()
        );
    }
}