package com.quickbite.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.Map;

@Getter
@AllArgsConstructor
public class DashboardAnalyticsResponse {

    private long totalUsers;
    private long totalCustomers;
    private long totalRestaurantOwners;
    private long totalDeliveryPartners;

    private long totalRestaurants;
    private long activeRestaurants;

    private long totalOrders;
    private long deliveredOrders;
    private long cancelledOrders;

    private BigDecimal totalRevenue;

    private Map<String, Long> ordersByStatus;
}