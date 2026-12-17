package com.quickbite.payment.service;

import com.quickbite.payment.dto.CreatePaymentRequest;
import com.quickbite.payment.dto.PaymentResponse;

import java.util.UUID;

public interface PaymentService {

    PaymentResponse createPayment(CreatePaymentRequest request);

    PaymentResponse getPaymentByOrderId(UUID orderId);

    PaymentResponse processPayment(UUID paymentId);

    PaymentResponse refundPayment(UUID paymentId);
}