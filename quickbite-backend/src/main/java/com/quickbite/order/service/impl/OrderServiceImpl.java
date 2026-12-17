package com.quickbite.order.service.impl;

import com.quickbite.cart.entity.Cart;
import com.quickbite.cart.entity.CartItem;
import com.quickbite.cart.repository.CartRepository;
import com.quickbite.coupon.service.CouponService;
import com.quickbite.delivery.entity.DeliveryPartner;
import com.quickbite.delivery.entity.DeliveryPartnerStatus;
import com.quickbite.delivery.repository.DeliveryPartnerRepository;
import com.quickbite.kafka.event.OrderCreatedEvent;
import com.quickbite.kafka.producer.OrderEventProducer;
import com.quickbite.notification.entity.NotificationType;
import com.quickbite.notification.service.NotificationService;
import com.quickbite.order.dto.CreateOrderRequest;
import com.quickbite.order.dto.OrderItemResponse;
import com.quickbite.order.dto.OrderResponse;
import com.quickbite.order.entity.Order;
import com.quickbite.order.entity.OrderItem;
import com.quickbite.order.entity.OrderStatus;
import com.quickbite.order.entity.PaymentStatus;
import com.quickbite.order.repository.OrderRepository;
import com.quickbite.order.service.OrderService;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.user.entity.User;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final com.quickbite.payment.repository.PaymentRepository payments;
    private final CartRepository cartRepository;
    private final RestaurantRepository restaurantRepository;
    private final DeliveryPartnerRepository deliveryPartnerRepository;
    private final UserRepository userRepository;
    private final org.springframework.beans.factory.ObjectProvider<OrderEventProducer> producers;
    private final org.springframework.context.ApplicationEventPublisher events;
    private final com.quickbite.kafka.consumer.NotificationEventConsumer localNotifications;
    private final NotificationService notificationService;
    private final CouponService couponService;

    @Override
    @Transactional
    public OrderResponse createOrder(
            CreateOrderRequest request) {

        User customer = getLoggedInUser();

        Cart cart =
                cartRepository.findByUserId(customer.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cart is empty"
                                ));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException(
                    "Cart is empty"
            );
        }

        Restaurant restaurant =
                cart.getItems()
                        .get(0)
                        .getMenuItem()
                        .getRestaurant();

        if (restaurant.getStatus() !=
                com.quickbite.restaurant.entity.RestaurantStatus.ACTIVE) {

            throw new RuntimeException(
                    "Restaurant is not currently accepting orders"
            );
        }

        for (var line : cart.getItems()) {
            var item = line.getMenuItem();
            if (!Boolean.TRUE.equals(item.getAvailable()) ||
                    !restaurant.getId().equals(item.getRestaurant().getId()) ||
                    item.getPrice().compareTo(line.getPrice()) != 0) {
                throw new IllegalStateException("Menu changed. Remove affected items and add them again.");
            }
        }

        BigDecimal subtotal =
                cart.getTotalAmount();

        BigDecimal deliveryFee =
                BigDecimal.valueOf(40);

        BigDecimal tax =
                subtotal.multiply(
                        BigDecimal.valueOf(0.05)
                ).setScale(2, java.math.RoundingMode.HALF_UP);

        BigDecimal discount =
                BigDecimal.ZERO;

        boolean couponApplied =
                request.getCouponCode() != null &&
                        !request.getCouponCode().isBlank();

        if (couponApplied) {

            discount =
                    couponService.calculateDiscount(
                            request.getCouponCode(),
                            subtotal
                    );
        }

        BigDecimal totalAmount =
                subtotal
                        .add(deliveryFee)
                        .add(tax)
                        .subtract(discount);

        Order order = new Order();

        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setStatus(OrderStatus.PLACED);
        order.setPaymentStatus(
                PaymentStatus.PENDING
        );

        order.setSubtotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setTax(tax);
        order.setDiscount(discount);
        order.setTotalAmount(totalAmount);

        order.setDeliveryAddress(
                request.getDeliveryAddress()
        );

        order.setDeliveryPhone(
                request.getDeliveryPhone()
        );

        order.setCustomerNote(
                request.getCustomerNote()
        );

        for (CartItem cartItem : cart.getItems()) {

            OrderItem orderItem =
                    new OrderItem();

            orderItem.setOrder(order);

            orderItem.setItemName(
                    cartItem.getMenuItem().getName()
            );

            orderItem.setItemPrice(
                    cartItem.getPrice()
            );

            orderItem.setQuantity(
                    cartItem.getQuantity()
            );

            orderItem.setSubtotal(
                    cartItem.getPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            cartItem.getQuantity()
                                    )
                            )
            );

            order.getItems().add(orderItem);
        }

        Order savedOrder =
                orderRepository.save(order);

        if (couponApplied) {

            couponService.recordCouponUsage(
                    request.getCouponCode(),
                    subtotal
            );
        }

        OrderCreatedEvent event =
                new OrderCreatedEvent(
                        savedOrder.getId(),
                        savedOrder.getCustomer().getId(),
                        savedOrder.getRestaurant().getId(),
                        savedOrder.getTotalAmount(),
                        savedOrder.getDeliveryAddress()
                );

        OrderEventProducer producer = producers.getIfAvailable();
        if (producer == null) {
            localNotifications.consumeOrderCreated(event);
        } else {
            events.publishEvent(event);
        }

        cart.getItems().clear();
        cart.setTotalAmount(
                BigDecimal.ZERO
        );

        cartRepository.save(cart);

        return mapToResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(
            UUID orderId) {

        Order order =
                getOrder(orderId);

        User user =
                getLoggedInUser();

        boolean customer =
                order.getCustomer()
                        .getId()
                        .equals(user.getId());

        boolean restaurantOwner =
                order.getRestaurant()
                        .getOwner()
                        .getId()
                        .equals(user.getId());

        boolean deliveryPartner =
                order.getDeliveryPartner() != null &&
                        order.getDeliveryPartner()
                                .getUser()
                                .getId()
                                .equals(user.getId());

        boolean admin =
                user.getRole() == UserRole.ADMIN;

        if (!customer &&
                !restaurantOwner &&
                !deliveryPartner &&
                !admin) {

            throw new RuntimeException(
                    "You are not allowed to view this order"
            );
        }

        return mapToResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders() {

        User user =
                getLoggedInUser();

        return orderRepository
                .findByCustomerIdOrderByCreatedAtDesc(
                        user.getId()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getRestaurantOrders(
            UUID restaurantId) {

        Restaurant restaurant =
                restaurantRepository
                        .findById(restaurantId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        validateRestaurantOwner(restaurant);

        return orderRepository
                .findByRestaurantIdOrderByCreatedAtDesc(
                        restaurantId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(
            UUID orderId,
            OrderStatus newStatus) {

        Order order =
                getOrder(orderId);

        validateRestaurantOwner(
                order.getRestaurant()
        );

        if (newStatus == OrderStatus.CONFIRMED && !payments.findByOrderId(orderId)
                .filter(p -> p.getStatus() == com.quickbite.payment.entity.PaymentStatus.SUCCESS ||
                        p.getMethod() == com.quickbite.payment.entity.PaymentMethod.CASH_ON_DELIVERY).isPresent()) {
            throw new IllegalStateException("Waiting for the customer to finish checkout");
        }
        validateRestaurantStatusTransition(
                order.getStatus(),
                newStatus
        );

        order.setStatus(newStatus);

        Order savedOrder =
                orderRepository.save(order);

        sendOrderStatusNotification(
                savedOrder
        );

        return mapToResponse(savedOrder);
    }

    @Override
    @Transactional
    public OrderResponse assignDeliveryPartner(
            UUID orderId,
            UUID deliveryPartnerId) {

        Order order =
                getOrder(orderId);

        validateRestaurantOwner(
                order.getRestaurant()
        );

        if (order.getStatus() !=
                OrderStatus.PREPARING) {

            throw new RuntimeException(
                    "Delivery partner cannot be assigned at this stage"
            );
        }

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findById(deliveryPartnerId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner not found"
                                ));

        if (partner.getStatus() !=
                DeliveryPartnerStatus.AVAILABLE) {

            throw new RuntimeException(
                    "Delivery partner is not available"
            );
        }

        order.setDeliveryPartner(partner);

        order.setStatus(
                OrderStatus.READY_FOR_PICKUP
        );

        partner.setStatus(
                DeliveryPartnerStatus.BUSY
        );

        deliveryPartnerRepository.save(
                partner
        );

        Order savedOrder =
                orderRepository.save(order);

        sendOrderStatusNotification(
                savedOrder
        );

        return mapToResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getDeliveryPartnerOrders() {

        User user =
                getLoggedInUser();

        DeliveryPartner partner =
                deliveryPartnerRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery partner profile not found"
                                ));

        return orderRepository
                .findAll()
                .stream()
                .filter(order ->
                        order.getDeliveryPartner() != null &&
                                order.getDeliveryPartner()
                                        .getId()
                                        .equals(partner.getId())
                )
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public void cancelOrder(
            UUID orderId) {

        Order order =
                getOrder(orderId);

        User user =
                getLoggedInUser();

        if (!order.getCustomer()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to cancel this order"
            );
        }

        if (order.getStatus() !=
                OrderStatus.PLACED &&
                order.getStatus() !=
                        OrderStatus.CONFIRMED) {

            throw new RuntimeException(
                    "This order can no longer be cancelled"
            );
        }

        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            payments.findByOrderId(orderId).orElseThrow()
                    .setStatus(com.quickbite.payment.entity.PaymentStatus.REFUNDED);
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        order.setStatus(
                OrderStatus.CANCELLED
        );

        Order savedOrder =
                orderRepository.save(order);

        sendOrderStatusNotification(
                savedOrder
        );
    }

    private void validateRestaurantStatusTransition(
            OrderStatus currentStatus,
            OrderStatus newStatus) {

        if (currentStatus == newStatus) {

            throw new RuntimeException(
                    "Order is already in " + newStatus + " status"
            );
        }

        if (currentStatus == OrderStatus.CANCELLED ||
                currentStatus == OrderStatus.DELIVERED) {

            throw new RuntimeException(
                    "Order status cannot be changed after "
                            + currentStatus
            );
        }

        boolean validTransition =
                switch (currentStatus) {

                    case PLACED ->
                            newStatus ==
                                    OrderStatus.CONFIRMED;

                    case CONFIRMED ->
                            newStatus ==
                                    OrderStatus.PREPARING;

                    case PREPARING ->
                            false;

                    case READY_FOR_PICKUP,
                         OUT_FOR_DELIVERY,
                         DELIVERED,
                         CANCELLED ->
                            false;
                };

        if (!validTransition) {

            throw new RuntimeException(
                    "Invalid order status transition from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }
    }

    private void sendOrderStatusNotification(
            Order order) {

        NotificationType notificationType;
        String title;
        String message;

        switch (order.getStatus()) {

            case CONFIRMED -> {

                notificationType =
                        NotificationType.ORDER_CONFIRMED;

                title =
                        "Order Confirmed";

                message =
                        "Your order has been confirmed by the restaurant.";
            }

            case PREPARING -> {

                notificationType =
                        NotificationType.ORDER_PREPARING;

                title =
                        "Order Being Prepared";

                message =
                        "The restaurant has started preparing your order.";
            }

            case READY_FOR_PICKUP -> {

                notificationType =
                        NotificationType.ORDER_READY;

                title =
                        "Order Ready";

                message =
                        "Your order is ready for pickup.";
            }

            case OUT_FOR_DELIVERY -> {

                notificationType =
                        NotificationType.ORDER_OUT_FOR_DELIVERY;

                title =
                        "Order Out for Delivery";

                message =
                        "Your order is on the way.";
            }

            case DELIVERED -> {

                notificationType =
                        NotificationType.ORDER_DELIVERED;

                title =
                        "Order Delivered";

                message =
                        "Your order has been delivered successfully.";
            }

            case CANCELLED -> {

                notificationType =
                        NotificationType.ORDER_CANCELLED;

                title =
                        "Order Cancelled";

                message =
                        "Your order has been cancelled.";
            }

            default -> {
                return;
            }
        }

        notificationService.createNotification(
                order.getCustomer().getId(),
                notificationType,
                title,
                message,
                order.getId().toString()
        );
    }

    private Order getOrder(
            UUID orderId) {

        return orderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        ));
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return userRepository
                .findByEmail(
                        authentication.getName()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));
    }

    private void validateRestaurantOwner(
            Restaurant restaurant) {

        User user =
                getLoggedInUser();

        if (!restaurant.getOwner()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to manage this restaurant"
            );
        }
    }

    private OrderResponse mapToResponse(
            Order order) {

        List<OrderItemResponse> items =
                order.getItems()
                        .stream()
                        .map(item ->
                                new OrderItemResponse(
                                        item.getId(),
                                        item.getItemName(),
                                        item.getItemPrice(),
                                        item.getQuantity(),
                                        item.getSubtotal()
                                )
                        )
                        .toList();

        UUID deliveryPartnerId =
                order.getDeliveryPartner() != null
                        ? order.getDeliveryPartner().getId()
                        : null;

        return new OrderResponse(
                order.getId(),
                order.getCustomer().getId(),
                order.getRestaurant().getId(),
                deliveryPartnerId,
                order.getStatus(),
                order.getPaymentStatus(),
                order.getSubtotal(),
                order.getDeliveryFee(),
                order.getTax(),
                order.getDiscount(),
                order.getTotalAmount(),
                order.getDeliveryAddress(),
                order.getDeliveryPhone(),
                order.getCustomerNote(),
                order.getCreatedAt(),
                items
        );
    }
}