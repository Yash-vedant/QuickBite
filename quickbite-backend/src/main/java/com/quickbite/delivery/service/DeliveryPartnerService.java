package com.quickbite.delivery.service;

import com.quickbite.delivery.dto.CreateDeliveryPartnerRequest;
import com.quickbite.delivery.dto.DeliveryPartnerResponse;
import com.quickbite.delivery.entity.DeliveryPartnerStatus;

import java.util.List;
import java.util.UUID;

public interface DeliveryPartnerService {

    DeliveryPartnerResponse createProfile(
            CreateDeliveryPartnerRequest request
    );

    DeliveryPartnerResponse getMyProfile();

    List<DeliveryPartnerResponse> getAvailablePartners();

    DeliveryPartnerResponse updateStatus(
            DeliveryPartnerStatus status
    );

    DeliveryPartnerResponse updateProfile(
            CreateDeliveryPartnerRequest request
    );

    void acceptOrder(UUID orderId);

    void markOrderDelivered(UUID orderId);
}