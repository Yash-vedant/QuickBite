package com.quickbite.support.service.impl;

import com.quickbite.support.dto.CreateSupportTicketRequest;
import com.quickbite.support.dto.SupportTicketResponse;
import com.quickbite.support.dto.UpdateTicketStatusRequest;
import com.quickbite.support.entity.SupportTicket;
import com.quickbite.support.entity.TicketStatus;
import com.quickbite.support.repository.SupportTicketRepository;
import com.quickbite.support.service.SupportTicketService;
import com.quickbite.user.entity.User;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupportTicketServiceImpl
        implements SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public SupportTicketResponse createTicket(
            CreateSupportTicketRequest request) {

        User customer = getLoggedInUser();

        SupportTicket ticket = new SupportTicket();

        ticket.setCustomer(customer);
        ticket.setSubject(request.getSubject());
        ticket.setCategory(request.getCategory());
        ticket.setDescription(request.getDescription());
        ticket.setOrderId(request.getOrderId());
        ticket.setStatus(TicketStatus.OPEN);

        return mapToResponse(
                ticketRepository.save(ticket)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getMyTickets() {

        User customer = getLoggedInUser();

        return ticketRepository
                .findByCustomerIdOrderByCreatedAtDesc(
                        customer.getId()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SupportTicketResponse getTicketById(
            UUID ticketId) {

        SupportTicket ticket =
                getTicket(ticketId);

        User user =
                getLoggedInUser();

        if (!ticket.getCustomer()
                .getId()
                .equals(user.getId()) &&
                user.getRole() != UserRole.ADMIN) {

            throw new RuntimeException(
                    "You are not allowed to access this ticket"
            );
        }

        return mapToResponse(ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getAllTickets() {

        requireAdmin();

        return ticketRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getTicketsByStatus(
            String status) {

        requireAdmin();

        TicketStatus ticketStatus;

        try {

            ticketStatus =
                    TicketStatus.valueOf(
                            status.toUpperCase()
                    );

        } catch (IllegalArgumentException ex) {

            throw new RuntimeException(
                    "Invalid ticket status"
            );
        }

        return ticketRepository
                .findByStatusOrderByCreatedAtDesc(
                        ticketStatus
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public SupportTicketResponse updateTicketStatus(
            UUID ticketId,
            UpdateTicketStatusRequest request) {

        requireAdmin();

        SupportTicket ticket =
                getTicket(ticketId);

        ticket.setStatus(
                request.getStatus()
        );

        return mapToResponse(
                ticketRepository.save(ticket)
        );
    }

    private SupportTicket getTicket(
            UUID ticketId) {

        return ticketRepository
                .findById(ticketId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Support ticket not found"
                        ));
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));
    }

    private void requireAdmin() {

        User user = getLoggedInUser();

        if (user.getRole() != UserRole.ADMIN) {

            throw new RuntimeException(
                    "Only administrators can perform this operation"
            );
        }
    }

    private SupportTicketResponse mapToResponse(
            SupportTicket ticket) {

        return new SupportTicketResponse(
                ticket.getId(),
                ticket.getCustomer().getId(),
                ticket.getSubject(),
                ticket.getCategory(),
                ticket.getDescription(),
                ticket.getOrderId(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt()
        );
    }
}