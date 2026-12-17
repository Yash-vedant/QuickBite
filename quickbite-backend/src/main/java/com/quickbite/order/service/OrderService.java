package com.quickbite.order.service;

import com.quickbite.order.dto.CreateOrderRequest;
import com.quickbite.order.dto.OrderResponse;
import com.quickbite.order.entity.OrderStatus;

import java.util.List;
import java.util.UUID;

public interface OrderService {

    OrderResponse createOrder(CreateOrderRequest request);

    OrderResponse getOrderById(UUID orderId);

    List<OrderResponse> getMyOrders();

    List<OrderResponse> getRestaurantOrders(UUID restaurantId);

    OrderResponse updateOrderStatus(
            UUID orderId,
            OrderStatus status
    );

    OrderResponse assignDeliveryPartner(
            UUID orderId,
            UUID deliveryPartnerId
    );

    List<OrderResponse> getDeliveryPartnerOrders();

    void cancelOrder(UUID orderId);
}