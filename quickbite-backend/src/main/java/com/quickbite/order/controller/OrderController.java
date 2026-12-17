package com.quickbite.order.controller;

import com.quickbite.order.dto.CreateOrderRequest;
import com.quickbite.order.dto.OrderResponse;
import com.quickbite.order.entity.OrderStatus;
import com.quickbite.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @Valid @RequestBody CreateOrderRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(orderService.createOrder(request));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable UUID orderId) {

        return ResponseEntity.ok(
                orderService.getOrderById(orderId)
        );
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders() {

        return ResponseEntity.ok(
                orderService.getMyOrders()
        );
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<OrderResponse>> getRestaurantOrders(
            @PathVariable UUID restaurantId) {

        return ResponseEntity.ok(
                orderService.getRestaurantOrders(restaurantId)
        );
    }

    @GetMapping("/delivery/my")
    public ResponseEntity<List<OrderResponse>>
    getDeliveryPartnerOrders() {

        return ResponseEntity.ok(
                orderService.getDeliveryPartnerOrders()
        );
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable UUID orderId,
            @RequestParam OrderStatus status) {

        return ResponseEntity.ok(
                orderService.updateOrderStatus(
                        orderId,
                        status
                )
        );
    }

    @PatchMapping("/{orderId}/assign-delivery/{deliveryPartnerId}")
    public ResponseEntity<OrderResponse> assignDeliveryPartner(
            @PathVariable UUID orderId,
            @PathVariable UUID deliveryPartnerId) {

        return ResponseEntity.ok(
                orderService.assignDeliveryPartner(
                        orderId,
                        deliveryPartnerId
                )
        );
    }

    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<Void> cancelOrder(
            @PathVariable UUID orderId) {

        orderService.cancelOrder(orderId);

        return ResponseEntity.noContent().build();
    }
}