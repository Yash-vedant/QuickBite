package com.quickbite.invoice.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class InvoiceResponse {

    private UUID invoiceId;
    private String invoiceNumber;
    private UUID orderId;

    private String customerName;
    private String customerEmail;

    private String restaurantName;

    private String deliveryAddress;
    private String deliveryPhone;

    private BigDecimal subtotal;
    private BigDecimal deliveryFee;
    private BigDecimal tax;
    private BigDecimal discount;
    private BigDecimal totalAmount;

    private LocalDateTime issuedAt;

    private List<InvoiceItemResponse> items;
}