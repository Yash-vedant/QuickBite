package com.quickbite.favorite.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class FavoriteResponse {

    private UUID favoriteId;
    private UUID restaurantId;
    private String restaurantName;
    private String restaurantImageUrl;
    private String city;
}