package com.quickbite.order.repository;

import com.quickbite.order.entity.Order;
import com.quickbite.order.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    List<Order> findByCustomerIdOrderByCreatedAtDesc(UUID customerId);

    List<Order> findByRestaurantIdOrderByCreatedAtDesc(UUID restaurantId);

    boolean existsByCustomerIdAndRestaurantIdAndStatus(
            UUID customerId,
            UUID restaurantId,
            OrderStatus status
    );

    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
}