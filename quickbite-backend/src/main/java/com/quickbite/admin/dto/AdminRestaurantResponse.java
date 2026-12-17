package com.quickbite.admin.dto;

import com.quickbite.restaurant.entity.RestaurantStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class AdminRestaurantResponse {

    private UUID restaurantId;
    private String name;
    private String city;
    private String state;
    private String phone;
    private RestaurantStatus status;
    private UUID ownerId;
    private String ownerName;
    private String ownerEmail;
}