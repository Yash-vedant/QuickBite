package com.quickbite.support.service;

import com.quickbite.support.dto.CreateSupportTicketRequest;
import com.quickbite.support.dto.SupportTicketResponse;
import com.quickbite.support.dto.UpdateTicketStatusRequest;

import java.util.List;
import java.util.UUID;

public interface SupportTicketService {

    SupportTicketResponse createTicket(
            CreateSupportTicketRequest request
    );

    List<SupportTicketResponse> getMyTickets();

    SupportTicketResponse getTicketById(UUID ticketId);

    List<SupportTicketResponse> getAllTickets();

    List<SupportTicketResponse> getTicketsByStatus(
            String status
    );

    SupportTicketResponse updateTicketStatus(
            UUID ticketId,
            UpdateTicketStatusRequest request
    );
}