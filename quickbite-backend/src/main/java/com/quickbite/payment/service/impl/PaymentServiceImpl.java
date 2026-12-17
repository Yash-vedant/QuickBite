package com.quickbite.payment.service.impl;

import com.quickbite.notification.entity.NotificationType;
import com.quickbite.notification.service.NotificationService;
import com.quickbite.order.entity.Order;
import com.quickbite.order.repository.OrderRepository;
import com.quickbite.payment.dto.CreatePaymentRequest;
import com.quickbite.payment.dto.PaymentResponse;
import com.quickbite.payment.entity.Payment;
import com.quickbite.payment.entity.PaymentMethod;
import com.quickbite.payment.entity.PaymentStatus;
import com.quickbite.payment.repository.PaymentRepository;
import com.quickbite.payment.service.PaymentService;
import com.quickbite.user.entity.User;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public PaymentResponse createPayment(
            CreatePaymentRequest request) {

        User user = getLoggedInUser();

        Order order = orderRepository
                .findById(request.getOrderId())
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        validateCustomerOrder(order, user);

        if (paymentRepository
                .findByOrderId(order.getId())
                .isPresent()) {

            throw new RuntimeException(
                    "Payment already exists for this order"
            );
        }

        Payment payment = new Payment();

        payment.setOrder(order);
        payment.setAmount(order.getTotalAmount());
        payment.setMethod(request.getMethod());

        if (order.getStatus() == com.quickbite.order.entity.OrderStatus.CANCELLED) {
            throw new IllegalStateException("Order cancelled");
        }
        payment.setStatus(PaymentStatus.PENDING);
        return mapToResponse(paymentRepository.save(payment));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByOrderId(
            UUID orderId) {

        User user = getLoggedInUser();

        Payment payment = paymentRepository
                .findByOrderId(orderId)
                .orElseThrow(() ->
                        new java.util.NoSuchElementException("Payment not found"));

        validateCustomerOrder(
                payment.getOrder(),
                user
        );

        return mapToResponse(payment);
    }

    @Override
    @Transactional
    public PaymentResponse processPayment(
            UUID paymentId) {

        User user = getLoggedInUser();

        Payment payment = getPayment(paymentId);

        validateCustomerOrder(
                payment.getOrder(),
                user
        );

        if (payment.getMethod() == PaymentMethod.CASH_ON_DELIVERY ||
                payment.getOrder().getStatus() == com.quickbite.order.entity.OrderStatus.CANCELLED ||
                payment.getStatus() != PaymentStatus.PENDING) {

            throw new RuntimeException(
                    "Payment cannot be processed"
            );
        }

        payment.setStatus(
                PaymentStatus.PROCESSING
        );

        paymentRepository.save(payment);

        // Mock payment processing.
        // A real payment gateway can be integrated later.

        payment.setStatus(
                PaymentStatus.SUCCESS
        );

        payment.setTransactionId(
                generateTransactionId()
        );

        Order order = payment.getOrder();

        order.setPaymentStatus(
                com.quickbite.order.entity.PaymentStatus.PAID
        );

        orderRepository.save(order);

        Payment savedPayment =
                paymentRepository.save(payment);

        sendPaymentSuccessNotification(
                savedPayment
        );

        return mapToResponse(savedPayment);
    }

    @Override
    @Transactional
    public PaymentResponse refundPayment(
            UUID paymentId) {

        User user = getLoggedInUser();

        if (user.getRole() != UserRole.ADMIN) {

            throw new RuntimeException(
                    "Only administrators can process refunds"
            );
        }

        Payment payment = getPayment(paymentId);

        if (payment.getStatus()
                != PaymentStatus.SUCCESS) {

            throw new RuntimeException(
                    "Only successful payments can be refunded"
            );
        }

        payment.setStatus(
                PaymentStatus.REFUNDED
        );

        payment.getOrder().setPaymentStatus(
                com.quickbite.order.entity.PaymentStatus.REFUNDED
        );

        orderRepository.save(
                payment.getOrder()
        );

        Payment savedPayment =
                paymentRepository.save(payment);

        sendPaymentRefundedNotification(
                savedPayment
        );

        return mapToResponse(savedPayment);
    }

    private Payment getPayment(UUID paymentId) {

        return paymentRepository
                .findById(paymentId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Payment not found"
                        ));
    }

    private void validateCustomerOrder(
            Order order,
            User user) {

        if (!order.getCustomer()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to access this payment"
            );
        }
    }

    private void sendPaymentSuccessNotification(
            Payment payment) {

        notificationService.createNotification(
                payment.getOrder()
                        .getCustomer()
                        .getId(),

                NotificationType.PAYMENT_SUCCESS,

                "Payment Successful",

                "Your payment of ₹"
                        + payment.getAmount()
                        + " was completed successfully.",

                payment.getId().toString()
        );
    }

    private void sendPaymentRefundedNotification(
            Payment payment) {

        notificationService.createNotification(
                payment.getOrder()
                        .getCustomer()
                        .getId(),

                NotificationType.PAYMENT_REFUNDED,

                "Payment Refunded",

                "Your payment of ₹"
                        + payment.getAmount()
                        + " has been refunded successfully.",

                payment.getId().toString()
        );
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

    private String generateTransactionId() {

        return "QB-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 16)
                .toUpperCase();
    }

    private PaymentResponse mapToResponse(
            Payment payment) {

        return new PaymentResponse(
                payment.getId(),
                payment.getOrder().getId(),
                payment.getAmount(),
                payment.getMethod(),
                payment.getStatus(),
                payment.getTransactionId(),
                payment.getFailureReason(),
                payment.getCreatedAt()
        );
    }
}