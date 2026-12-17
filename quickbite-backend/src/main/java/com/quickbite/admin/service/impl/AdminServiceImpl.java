package com.quickbite.admin.service.impl;

import com.quickbite.admin.dto.AdminRestaurantResponse;
import com.quickbite.admin.dto.AdminUserResponse;
import com.quickbite.admin.dto.UpdateRestaurantStatusRequest;
import com.quickbite.admin.dto.UpdateUserStatusRequest;
import com.quickbite.admin.service.AdminService;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;

    @Override
    @Transactional(readOnly = true)
    public List<AdminUserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapUser)
                .toList();
    }

    @Override
    @Transactional
    public AdminUserResponse updateUserStatus(
            UUID userId,
            UpdateUserStatusRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        user.setStatus(request.getStatus());

        return mapUser(
                userRepository.save(user)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminRestaurantResponse> getAllRestaurants() {

        return restaurantRepository.findAll()
                .stream()
                .map(this::mapRestaurant)
                .toList();
    }

    @Override
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(cacheNames = {"restaurants", "restaurant"}, allEntries = true)
    public AdminRestaurantResponse updateRestaurantStatus(
            UUID restaurantId,
            UpdateRestaurantStatusRequest request) {

        Restaurant restaurant =
                restaurantRepository.findById(restaurantId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        restaurant.setStatus(request.getStatus());

        return mapRestaurant(
                restaurantRepository.save(restaurant)
        );
    }

    private AdminUserResponse mapUser(User user) {

        return new AdminUserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getStatus()
        );
    }

    private AdminRestaurantResponse mapRestaurant(
            Restaurant restaurant) {

        User owner = restaurant.getOwner();

        String ownerName =
                owner.getFirstName()
                        + " "
                        + owner.getLastName();

        return new AdminRestaurantResponse(
                restaurant.getId(),
                restaurant.getName(),
                restaurant.getCity(),
                restaurant.getState(),
                restaurant.getPhone(),
                restaurant.getStatus(),
                owner.getId(),
                ownerName,
                owner.getEmail()
        );
    }
}