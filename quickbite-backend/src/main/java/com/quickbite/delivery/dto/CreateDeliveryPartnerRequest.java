package com.quickbite.delivery.dto;

import com.quickbite.delivery.entity.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateDeliveryPartnerRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    private String fullName;

    @NotBlank(message = "Phone is required")
    @Size(max = 20)
    private String phone;

    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;

    @Size(max = 30)
    private String vehicleNumber;
}