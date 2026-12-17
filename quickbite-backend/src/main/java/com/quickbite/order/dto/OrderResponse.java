package com.quickbite.order.dto;

import com.quickbite.order.entity.OrderStatus;
import com.quickbite.order.entity.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class OrderResponse {

    private UUID orderId;

    private UUID customerId;

    private UUID restaurantId;

    private UUID deliveryPartnerId;

    private OrderStatus status;

    private PaymentStatus paymentStatus;

    private BigDecimal subtotal;

    private BigDecimal deliveryFee;

    private BigDecimal tax;

    private BigDecimal discount;

    private BigDecimal totalAmount;

    private String deliveryAddress;

    private String deliveryPhone;

    private String customerNote;

    private LocalDateTime createdAt;

    private List<OrderItemResponse> items;
}