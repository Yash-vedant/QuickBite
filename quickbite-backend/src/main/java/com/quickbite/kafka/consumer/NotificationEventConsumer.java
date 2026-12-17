package com.quickbite.kafka.consumer;

import com.quickbite.kafka.config.KafkaConfig;
import com.quickbite.kafka.event.OrderCreatedEvent;
import com.quickbite.notification.entity.NotificationType;
import com.quickbite.notification.service.NotificationService;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventConsumer {

    private final NotificationService notificationService;
    private final RestaurantRepository restaurantRepository;

    @KafkaListener(
            topics = KafkaConfig.ORDER_CREATED_TOPIC,
            groupId = "quickbite-notification-consumer"
    )
    @org.springframework.transaction.annotation.Transactional
    public void consumeOrderCreated(OrderCreatedEvent event) {

        log.info(
                "Processing order created notification. Order ID: {}, Customer ID: {}, Amount: {}",
                event.getOrderId(),
                event.getCustomerId(),
                event.getTotalAmount()
        );

        // Customer notification
        notificationService.createNotification(
                event.getCustomerId(),
                NotificationType.ORDER_PLACED,
                "Order Placed",
                "Your order has been placed successfully.",
                event.getOrderId().toString()
        );

        log.info(
                "Customer notification created. Order ID: {}, Customer ID: {}",
                event.getOrderId(),
                event.getCustomerId()
        );

        // Find restaurant
        Restaurant restaurant =
                restaurantRepository.findById(event.getRestaurantId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        // Restaurant owner notification
        notificationService.createNotification(
                restaurant.getOwner().getId(),
                NotificationType.ORDER_PLACED,
                "New Order Received",
                "You have received a new order.",
                event.getOrderId().toString()
        );

        log.info(
                "Restaurant owner notification created. Order ID: {}, Restaurant ID: {}, Owner ID: {}",
                event.getOrderId(),
                restaurant.getId(),
                restaurant.getOwner().getId()
        );
    }
}