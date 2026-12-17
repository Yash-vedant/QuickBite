package com.quickbite.restaurant.service;

import com.quickbite.restaurant.dto.CreateRestaurantRequest;
import com.quickbite.restaurant.dto.RestaurantResponse;

import java.util.List;
import java.util.UUID;

public interface RestaurantService {

    RestaurantResponse createRestaurant(CreateRestaurantRequest request);

    List<RestaurantResponse> search(String query);

    List<RestaurantResponse> getMine();

    List<RestaurantResponse> getAllRestaurants();

    RestaurantResponse getRestaurantById(UUID restaurantId);

    RestaurantResponse updateRestaurant(
            UUID restaurantId,
            CreateRestaurantRequest request
    );

    void deleteRestaurant(UUID restaurantId);
}