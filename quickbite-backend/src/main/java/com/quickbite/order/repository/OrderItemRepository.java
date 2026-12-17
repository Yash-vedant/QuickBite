package com.quickbite.order.repository;

import com.quickbite.order.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface OrderItemRepository
        extends JpaRepository<OrderItem, UUID> {
}