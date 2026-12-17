package com.quickbite.delivery.service.impl;

import com.quickbite.delivery.dto.CreateDeliveryPartnerRequest;
import com.quickbite.delivery.dto.DeliveryPartnerResponse;
import com.quickbite.delivery.entity.DeliveryPartner;
import com.quickbite.delivery.entity.DeliveryPartnerStatus;
import com.quickbite.delivery.repository.DeliveryPartnerRepository;
import com.quickbite.delivery.service.DeliveryPartnerService;
import com.quickbite.order.entity.Order;
import com.quickbite.order.entity.OrderStatus;
import com.quickbite.order.repository.OrderRepository;
import com.quickbite.notification.entity.NotificationType;
import com.quickbite.notification.service.NotificationService;
import com.quickbite.user.entity.User;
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
public class DeliveryPartnerServiceImpl
        implements DeliveryPartnerService {

    private final DeliveryPartnerRepository deliveryPartnerRepository;
    private final UserRepository userRepository;
    private final com.quickbite.payment.repository.PaymentRepository payments;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public DeliveryPartnerResponse createProfile(
            CreateDeliveryPartnerRequest request) {

        User user = getLoggedInUser();

        if (deliveryPartnerRepository
                .findByUserId(user.getId())
                .isPresent()) {

            throw new RuntimeException(
                    "Delivery partner profile already exists"
            );
        }

        DeliveryPartner partner = new DeliveryPartner();

        partner.setUser(user);
        partner.setFullName(request.getFullName());
        partner.setPhone(request.getPhone());
        partner.setVehicleType(request.getVehicleType());
        partner.setVehicleNumber(request.getVehicleNumber());
        partner.setStatus(DeliveryPartnerStatus.OFFLINE);

        return mapToResponse(
                deliveryPartnerRepository.save(partner)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public DeliveryPartnerResponse getMyProfile() {

        User user = getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        return mapToResponse(partner);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeliveryPartnerResponse> getAvailablePartners() {

        return deliveryPartnerRepository
                .findByStatus(
                        DeliveryPartnerStatus.AVAILABLE
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public DeliveryPartnerResponse updateStatus(
            DeliveryPartnerStatus status) {

        User user = getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        if (partner.getStatus()
                == DeliveryPartnerStatus.BLOCKED) {

            throw new RuntimeException(
                    "Blocked delivery partner cannot change status"
            );
        }

        if (partner.getStatus() == DeliveryPartnerStatus.BUSY ||
                (status != DeliveryPartnerStatus.AVAILABLE && status != DeliveryPartnerStatus.OFFLINE)) {
            throw new IllegalStateException("Only idle riders can change availability");
        }
        partner.setStatus(status);

        return mapToResponse(
                deliveryPartnerRepository.save(partner)
        );
    }

    @Override
    @Transactional
    public DeliveryPartnerResponse updateProfile(
            CreateDeliveryPartnerRequest request) {

        User user = getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        partner.setFullName(request.getFullName());
        partner.setPhone(request.getPhone());
        partner.setVehicleType(request.getVehicleType());
        partner.setVehicleNumber(request.getVehicleNumber());

        return mapToResponse(
                deliveryPartnerRepository.save(partner)
        );
    }

    @Override
    @Transactional
    public void acceptOrder(UUID orderId) {

        User user = getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        if (partner.getStatus()
                == DeliveryPartnerStatus.BLOCKED) {

            throw new RuntimeException(
                    "Blocked delivery partner cannot accept orders"
            );
        }

        if (partner.getStatus()
                != DeliveryPartnerStatus.BUSY) {

            throw new RuntimeException(
                    "Delivery partner is not available"
            );
        }

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        ));

        if (order.getDeliveryPartner() == null || !partner.getId().equals(order.getDeliveryPartner().getId())) {

            throw new RuntimeException(
                    "This order is not assigned to you"
            );
        }

        if (order.getStatus()
                != OrderStatus.READY_FOR_PICKUP) {

            throw new RuntimeException(
                    "Order is not ready for pickup"
            );
        }

        order.setDeliveryPartner(partner);
        order.setStatus(
                OrderStatus.OUT_FOR_DELIVERY
        );

        partner.setStatus(
                DeliveryPartnerStatus.BUSY
        );

        orderRepository.save(order);
        deliveryPartnerRepository.save(partner);

        notificationService.createNotification(
                order.getCustomer().getId(),
                NotificationType.ORDER_OUT_FOR_DELIVERY,
                "Order Out for Delivery",
                "Your order has been picked up and is on the way.",
                order.getId().toString()
        );
    }

    @Override
    @Transactional
    public void markOrderDelivered(UUID orderId) {

        User user = getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        ));

        if (order.getDeliveryPartner() == null ||
                !order.getDeliveryPartner()
                        .getId()
                        .equals(partner.getId())) {

            throw new RuntimeException(
                    "This order is not assigned to you"
            );
        }

        if (order.getStatus()
                != OrderStatus.OUT_FOR_DELIVERY) {

            throw new RuntimeException(
                    "Order is not out for delivery"
            );
        }

        payments.findByOrderId(orderId)
                .filter(p -> p.getMethod() == com.quickbite.payment.entity.PaymentMethod.CASH_ON_DELIVERY)
                .ifPresent(p -> {
                    p.setStatus(com.quickbite.payment.entity.PaymentStatus.SUCCESS);
                    p.setTransactionId("COD-" + orderId);
                    order.setPaymentStatus(com.quickbite.order.entity.PaymentStatus.PAID);
                });
        order.setStatus(
                OrderStatus.DELIVERED
        );

        partner.setStatus(
                DeliveryPartnerStatus.AVAILABLE
        );

        orderRepository.save(order);
        deliveryPartnerRepository.save(partner);

        notificationService.createNotification(
                order.getCustomer().getId(),
                NotificationType.ORDER_DELIVERED,
                "Order Delivered",
                "Your order has been delivered successfully.",
                order.getId().toString()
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

    private DeliveryPartnerResponse mapToResponse(
            DeliveryPartner partner) {

        return new DeliveryPartnerResponse(
                partner.getId(),
                partner.getUser().getId(),
                partner.getFullName(),
                partner.getPhone(),
                partner.getVehicleType(),
                partner.getVehicleNumber(),
                partner.getStatus()
        );
    }
}