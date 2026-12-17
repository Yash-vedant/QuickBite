package com.quickbite.invoice.controller;

import com.quickbite.invoice.dto.InvoiceResponse;
import com.quickbite.invoice.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @PostMapping("/order/{orderId}")
    public ResponseEntity<InvoiceResponse> generateInvoice(
            @PathVariable UUID orderId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        invoiceService.generateInvoice(orderId)
                );
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<InvoiceResponse> getInvoiceByOrderId(
            @PathVariable UUID orderId) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceByOrderId(orderId)
        );
    }

    @GetMapping("/{invoiceId}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable UUID invoiceId) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceById(invoiceId)
        );
    }
}