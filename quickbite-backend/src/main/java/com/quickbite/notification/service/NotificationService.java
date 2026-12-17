package com.quickbite.notification.service;

import com.quickbite.notification.dto.NotificationResponse;
import com.quickbite.notification.entity.NotificationType;

import java.util.List;
import java.util.UUID;

public interface NotificationService {

    NotificationResponse createNotification(
            UUID userId,
            NotificationType type,
            String title,
            String message,
            String referenceId
    );

    List<NotificationResponse> getMyNotifications();

    List<NotificationResponse> getUnreadNotifications();

    long getUnreadCount();

    void markAsRead(UUID notificationId);

    void markAllAsRead();
}