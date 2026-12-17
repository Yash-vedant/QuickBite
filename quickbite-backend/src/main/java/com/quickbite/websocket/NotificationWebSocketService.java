package com.quickbite.websocket;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationWebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(
            UUID userId,
            Object notification) {

        messagingTemplate.convertAndSend(
                "/queue/notifications/" + userId,
                notification
        );
    }

    public void sendRestaurantNotification(
            UUID restaurantId,
            Object notification) {

        messagingTemplate.convertAndSend(
                "/topic/restaurants/" + restaurantId,
                notification
        );
    }

    public void sendAdminNotification(
            Object notification) {

        messagingTemplate.convertAndSend(
                "/topic/admin/notifications",
                notification
        );
    }
}