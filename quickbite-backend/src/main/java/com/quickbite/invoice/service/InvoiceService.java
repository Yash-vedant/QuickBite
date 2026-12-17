package com.quickbite.invoice.service;

import com.quickbite.invoice.dto.InvoiceResponse;

import java.util.UUID;

public interface InvoiceService {

    InvoiceResponse generateInvoice(UUID orderId);

    InvoiceResponse getInvoiceByOrderId(UUID orderId);

    InvoiceResponse getInvoiceById(UUID invoiceId);
}