package com.quickbite.delivery.controller;

import com.quickbite.delivery.dto.CreateDeliveryPartnerRequest;
import com.quickbite.delivery.dto.DeliveryPartnerResponse;
import com.quickbite.delivery.entity.DeliveryPartnerStatus;
import com.quickbite.delivery.service.DeliveryPartnerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
public class DeliveryPartnerController {

    private final DeliveryPartnerService deliveryPartnerService;

    @PostMapping("/profile")
    public ResponseEntity<DeliveryPartnerResponse> createProfile(
            @Valid @RequestBody CreateDeliveryPartnerRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        deliveryPartnerService.createProfile(request)
                );
    }

    @GetMapping("/profile")
    public ResponseEntity<DeliveryPartnerResponse> getMyProfile() {

        return ResponseEntity.ok(
                deliveryPartnerService.getMyProfile()
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<DeliveryPartnerResponse> updateProfile(
            @Valid @RequestBody CreateDeliveryPartnerRequest request) {

        return ResponseEntity.ok(
                deliveryPartnerService.updateProfile(request)
        );
    }

    @PatchMapping("/status")
    public ResponseEntity<DeliveryPartnerResponse> updateStatus(
            @RequestParam DeliveryPartnerStatus status) {

        return ResponseEntity.ok(
                deliveryPartnerService.updateStatus(status)
        );
    }

    @GetMapping("/available")
    public ResponseEntity<List<DeliveryPartnerResponse>>
    getAvailablePartners() {

        return ResponseEntity.ok(
                deliveryPartnerService.getAvailablePartners()
        );
    }

    @PatchMapping("/orders/{orderId}/accept")
    public ResponseEntity<Void> acceptOrder(
            @PathVariable UUID orderId) {

        deliveryPartnerService.acceptOrder(orderId);

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/orders/{orderId}/delivered")
    public ResponseEntity<Void> markOrderDelivered(
            @PathVariable UUID orderId) {

        deliveryPartnerService.markOrderDelivered(orderId);

        return ResponseEntity.ok().build();
    }
}