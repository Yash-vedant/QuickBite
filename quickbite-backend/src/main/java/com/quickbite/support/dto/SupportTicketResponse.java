package com.quickbite.support.dto;

import com.quickbite.support.entity.TicketCategory;
import com.quickbite.support.entity.TicketStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class SupportTicketResponse {

    private UUID ticketId;
    private UUID customerId;
    private String subject;
    private TicketCategory category;
    private String description;
    private String orderId;
    private TicketStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}