package com.quickbite.admin.service;

import com.quickbite.admin.dto.AdminRestaurantResponse;
import com.quickbite.admin.dto.AdminUserResponse;
import com.quickbite.admin.dto.UpdateRestaurantStatusRequest;
import com.quickbite.admin.dto.UpdateUserStatusRequest;

import java.util.List;
import java.util.UUID;

public interface AdminService {

    List<AdminUserResponse> getAllUsers();

    AdminUserResponse updateUserStatus(
            UUID userId,
            UpdateUserStatusRequest request
    );

    List<AdminRestaurantResponse> getAllRestaurants();

    AdminRestaurantResponse updateRestaurantStatus(
            UUID restaurantId,
            UpdateRestaurantStatusRequest request
    );
}