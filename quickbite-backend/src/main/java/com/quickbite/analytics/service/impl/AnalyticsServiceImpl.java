package com.quickbite.analytics.service.impl;

import com.quickbite.analytics.dto.DashboardAnalyticsResponse;
import com.quickbite.analytics.repository.AnalyticsRepository;
import com.quickbite.analytics.service.AnalyticsService;
import com.quickbite.order.entity.OrderStatus;
import com.quickbite.restaurant.entity.RestaurantStatus;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsServiceImpl implements AnalyticsService {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final AnalyticsRepository analyticsRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardAnalyticsResponse getDashboardAnalytics() {

        long totalUsers =
                userRepository.count();

        long totalCustomers =
                userRepository.countByRole(UserRole.CUSTOMER);

        long totalRestaurantOwners =
                userRepository.countByRole(
                        UserRole.RESTAURANT_OWNER
                );

        long totalDeliveryPartners =
                userRepository.countByRole(
                        UserRole.DELIVERY_PARTNER
                );

        long totalRestaurants =
                restaurantRepository.count();

        long activeRestaurants =
                restaurantRepository.countByStatus(
                        RestaurantStatus.ACTIVE
                );

        long totalOrders =
                analyticsRepository.count();

        long deliveredOrders =
                analyticsRepository.countByStatus(
                        OrderStatus.DELIVERED
                );

        long cancelledOrders =
                analyticsRepository.countByStatus(
                        OrderStatus.CANCELLED
                );

        BigDecimal totalRevenue =
                analyticsRepository.calculateRevenueByStatus(
                        OrderStatus.DELIVERED
                );

        Map<String, Long> ordersByStatus =
                new LinkedHashMap<>();

        analyticsRepository.countOrdersByStatus()
                .forEach(row -> {

                    OrderStatus status =
                            (OrderStatus) row[0];

                    Long count =
                            (Long) row[1];

                    ordersByStatus.put(
                            status.name(),
                            count
                    );
                });

        return new DashboardAnalyticsResponse(
                totalUsers,
                totalCustomers,
                totalRestaurantOwners,
                totalDeliveryPartners,
                totalRestaurants,
                activeRestaurants,
                totalOrders,
                deliveredOrders,
                cancelledOrders,
                totalRevenue,
                ordersByStatus
        );
    }
}