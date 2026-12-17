package com.quickbite.restaurant.service.impl;

import com.quickbite.restaurant.dto.CreateRestaurantRequest;
import com.quickbite.restaurant.dto.RestaurantResponse;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.entity.RestaurantStatus;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.restaurant.service.RestaurantService;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RestaurantServiceImpl
        implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public RestaurantResponse createRestaurant(
            CreateRestaurantRequest request) {

        User owner = getLoggedInUser();

        Restaurant restaurant = new Restaurant();

        restaurant.setName(request.getName());
        restaurant.setDescription(request.getDescription());
        restaurant.setAddress(request.getAddress());
        restaurant.setCity(request.getCity());
        restaurant.setState(request.getState());
        restaurant.setPincode(request.getPincode());
        restaurant.setPhone(request.getPhone());
        restaurant.setImageUrl(request.getImageUrl());

        restaurant.setStatus(
                RestaurantStatus.PENDING
        );

        restaurant.setOwner(owner);

        Restaurant savedRestaurant =
                restaurantRepository.save(restaurant);

        return mapToResponse(savedRestaurant);
    }

    @Override
    @Cacheable(value = "restaurants")
    @Transactional(readOnly = true)
    public List<RestaurantResponse> getAllRestaurants() {

        return restaurantRepository
                .findByStatus(RestaurantStatus.ACTIVE)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Cacheable(
            value = "restaurant",
            key = "#restaurantId"
    )
    @Transactional(readOnly = true)
    public RestaurantResponse getRestaurantById(
            UUID restaurantId) {

        Restaurant restaurant =
                restaurantRepository
                        .findById(restaurantId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        return mapToResponse(restaurant);
    }

    @Override
    @Caching(evict = {
            @CacheEvict(
                    value = "restaurant",
                    key = "#restaurantId"
            ),
            @CacheEvict(
                    value = "restaurants",
                    allEntries = true
            )
    })
    @Transactional
    public RestaurantResponse updateRestaurant(
            UUID restaurantId,
            CreateRestaurantRequest request) {

        Restaurant restaurant =
                restaurantRepository
                        .findById(restaurantId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        User loggedInUser =
                getLoggedInUser();

        if (!restaurant.getOwner()
                .getId()
                .equals(loggedInUser.getId())) {

            throw new RuntimeException(
                    "You are not allowed to update this restaurant"
            );
        }

        restaurant.setName(request.getName());
        restaurant.setDescription(request.getDescription());
        restaurant.setAddress(request.getAddress());
        restaurant.setCity(request.getCity());
        restaurant.setState(request.getState());
        restaurant.setPincode(request.getPincode());
        restaurant.setPhone(request.getPhone());
        restaurant.setImageUrl(request.getImageUrl());

        Restaurant updatedRestaurant =
                restaurantRepository.save(restaurant);

        return mapToResponse(updatedRestaurant);
    }

    @Override
    @Caching(evict = {
            @CacheEvict(
                    value = "restaurant",
                    key = "#restaurantId"
            ),
            @CacheEvict(
                    value = "restaurants",
                    allEntries = true
            )
    })
    @Transactional
    public void deleteRestaurant(
            UUID restaurantId) {

        Restaurant restaurant =
                restaurantRepository
                        .findById(restaurantId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Restaurant not found"
                                ));

        User loggedInUser =
                getLoggedInUser();

        if (!restaurant.getOwner()
                .getId()
                .equals(loggedInUser.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this restaurant"
            );
        }

        restaurantRepository.delete(restaurant);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<RestaurantResponse> getMine() {
        return restaurantRepository.findByOwnerId(getLoggedInUser().getId()).stream()
                .map(this::mapToResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RestaurantResponse> search(String query) {
        String term = "%" + query.strip().toLowerCase(java.util.Locale.ROOT) + "%";
        return restaurantRepository.search(RestaurantStatus.ACTIVE, term)
                .stream().map(this::mapToResponse).toList();
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));
    }

    private RestaurantResponse mapToResponse(
            Restaurant restaurant) {

        return new RestaurantResponse(
                restaurant.getId(),
                restaurant.getName(),
                restaurant.getDescription(),
                restaurant.getAddress(),
                restaurant.getCity(),
                restaurant.getState(),
                restaurant.getPincode(),
                restaurant.getPhone(),
                restaurant.getImageUrl(),
                restaurant.getStatus(),
                restaurant.getOwner().getId()
        );
    }
}