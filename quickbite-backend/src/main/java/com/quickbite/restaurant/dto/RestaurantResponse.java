package com.quickbite.restaurant.dto;

import com.quickbite.restaurant.entity.RestaurantStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
@lombok.NoArgsConstructor
public class RestaurantResponse {

    private UUID restaurantId;
    private String name;
    private String description;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String phone;
    private String imageUrl;
    private RestaurantStatus status;
    private UUID ownerId;
}