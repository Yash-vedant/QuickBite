package com.quickbite.admin.dto;

import com.quickbite.restaurant.entity.RestaurantStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateRestaurantStatusRequest {

    @NotNull(message = "Restaurant status is required")
    private RestaurantStatus status;
}