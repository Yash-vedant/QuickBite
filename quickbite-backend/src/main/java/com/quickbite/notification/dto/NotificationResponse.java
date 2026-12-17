package com.quickbite.notification.dto;

import com.quickbite.notification.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class NotificationResponse {

    private UUID notificationId;
    private NotificationType type;
    private String title;
    private String message;
    private String referenceId;
    private Boolean read;
    private LocalDateTime createdAt;
}