package com.quickbite.invoice.repository;

import com.quickbite.invoice.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    Optional<Invoice> findByOrderId(UUID orderId);

    boolean existsByOrderId(UUID orderId);

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
}