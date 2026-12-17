package com.quickbite.delivery.dto;

import com.quickbite.delivery.entity.DeliveryPartnerStatus;
import com.quickbite.delivery.entity.VehicleType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class DeliveryPartnerResponse {

    private UUID deliveryPartnerId;
    private UUID userId;
    private String fullName;
    private String phone;
    private VehicleType vehicleType;
    private String vehicleNumber;
    private DeliveryPartnerStatus status;
}