package com.quickbite.support.controller;

import com.quickbite.support.dto.CreateSupportTicketRequest;
import com.quickbite.support.dto.SupportTicketResponse;
import com.quickbite.support.dto.UpdateTicketStatusRequest;
import com.quickbite.support.service.SupportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/support/tickets")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    @PostMapping
    public ResponseEntity<SupportTicketResponse> createTicket(
            @Valid @RequestBody CreateSupportTicketRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        supportTicketService.createTicket(request)
                );
    }

    @GetMapping("/my")
    public ResponseEntity<List<SupportTicketResponse>> getMyTickets() {

        return ResponseEntity.ok(
                supportTicketService.getMyTickets()
        );
    }

    @GetMapping("/{ticketId}")
    public ResponseEntity<SupportTicketResponse> getTicket(
            @PathVariable UUID ticketId) {

        return ResponseEntity.ok(
                supportTicketService.getTicketById(ticketId)
        );
    }

    @GetMapping
    public ResponseEntity<List<SupportTicketResponse>> getAllTickets() {

        return ResponseEntity.ok(
                supportTicketService.getAllTickets()
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SupportTicketResponse>>
    getTicketsByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                supportTicketService.getTicketsByStatus(status)
        );
    }

    @PatchMapping("/{ticketId}/status")
    public ResponseEntity<SupportTicketResponse> updateStatus(
            @PathVariable UUID ticketId,
            @Valid @RequestBody UpdateTicketStatusRequest request) {

        return ResponseEntity.ok(
                supportTicketService.updateTicketStatus(
                        ticketId,
                        request
                )
        );
    }
}