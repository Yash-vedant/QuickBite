package com.quickbite.menu.service.impl;

import com.quickbite.menu.dto.CreateMenuItemRequest;
import com.quickbite.menu.dto.MenuItemResponse;
import com.quickbite.menu.entity.MenuItem;
import com.quickbite.menu.entity.MenuItemStatus;
import com.quickbite.menu.repository.MenuItemRepository;
import com.quickbite.menu.service.MenuItemService;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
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
public class MenuItemServiceImpl implements MenuItemService {

    private final org.springframework.beans.factory.ObjectProvider<org.springframework.cache.CacheManager> caches;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    @Override
    @Caching(evict = {
            @CacheEvict(value = "restaurantMenu", key = "#restaurantId"),
            @CacheEvict(value = "availableMenu", key = "#restaurantId")
    })
    @Transactional
    public MenuItemResponse createMenuItem(
            UUID restaurantId,
            CreateMenuItemRequest request) {

        Restaurant restaurant = getRestaurant(restaurantId);

        validateOwner(restaurant);

        MenuItem menuItem = new MenuItem();

        menuItem.setName(request.getName());
        menuItem.setDescription(request.getDescription());
        menuItem.setPrice(request.getPrice());
        menuItem.setImageUrl(request.getImageUrl());
        menuItem.setVegetarian(request.getVegetarian());
        menuItem.setAvailable(true);
        menuItem.setStatus(MenuItemStatus.AVAILABLE);
        menuItem.setRestaurant(restaurant);

        return mapToResponse(
                menuItemRepository.save(menuItem)
        );
    }

    @Override
    @Cacheable(
            value = "restaurantMenu",
            key = "#restaurantId"
    )
    @Transactional(readOnly = true)
    public List<MenuItemResponse> getRestaurantMenu(
            UUID restaurantId) {

        return menuItemRepository
                .findByRestaurantId(restaurantId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Cacheable(
            value = "availableMenu",
            key = "#restaurantId"
    )
    @Transactional(readOnly = true)
    public List<MenuItemResponse> getAvailableMenu(
            UUID restaurantId) {

        return menuItemRepository
                .findByRestaurantIdAndAvailableTrue(
                        restaurantId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MenuItemResponse getMenuItemById(
            UUID menuItemId) {

        return mapToResponse(
                getMenuItem(menuItemId)
        );
    }

    @Override
    @Transactional
    public MenuItemResponse updateMenuItem(
            UUID menuItemId,
            CreateMenuItemRequest request) {

        MenuItem menuItem =
                getMenuItem(menuItemId);

        Restaurant restaurant =
                menuItem.getRestaurant();

        validateOwner(restaurant);

        menuItem.setName(request.getName());
        menuItem.setDescription(request.getDescription());
        menuItem.setPrice(request.getPrice());
        menuItem.setImageUrl(request.getImageUrl());
        menuItem.setVegetarian(
                request.getVegetarian()
        );

        MenuItem savedMenuItem =
                menuItemRepository.save(menuItem);

        evictMenuCaches(
                restaurant.getId()
        );

        return mapToResponse(savedMenuItem);
    }

    @Override
    @Transactional
    public void deleteMenuItem(
            UUID menuItemId) {

        MenuItem menuItem =
                getMenuItem(menuItemId);

        Restaurant restaurant =
                menuItem.getRestaurant();

        validateOwner(restaurant);

        UUID restaurantId =
                restaurant.getId();

        menuItemRepository.delete(menuItem);

        evictMenuCaches(restaurantId);
    }

    @Override
    @Transactional
    public MenuItemResponse updateAvailability(
            UUID menuItemId,
            Boolean available) {

        MenuItem menuItem =
                getMenuItem(menuItemId);

        Restaurant restaurant =
                menuItem.getRestaurant();

        validateOwner(restaurant);

        menuItem.setAvailable(available);

        menuItem.setStatus(
                available
                        ? MenuItemStatus.AVAILABLE
                        : MenuItemStatus.UNAVAILABLE
        );

        MenuItem savedMenuItem =
                menuItemRepository.save(menuItem);

        evictMenuCaches(
                restaurant.getId()
        );

        return mapToResponse(savedMenuItem);
    }

    private void evictMenuCaches(
            UUID restaurantId) {

        caches.ifAvailable(manager -> {
            for (String name : java.util.List.of("restaurantMenu", "availableMenu")) {
                var cache = manager.getCache(name);
                if (cache != null) cache.evict(restaurantId);
            }
        });
    }

    private Restaurant getRestaurant(
            UUID restaurantId) {

        return restaurantRepository
                .findById(restaurantId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Restaurant not found"
                        ));
    }

    private MenuItem getMenuItem(
            UUID menuItemId) {

        return menuItemRepository
                .findById(menuItemId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Menu item not found"
                        ));
    }

    private void validateOwner(
            Restaurant restaurant) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        User user =
                userRepository
                        .findByEmail(
                                authentication.getName()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                ));

        if (!restaurant.getOwner()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to manage this restaurant"
            );
        }
    }

    private MenuItemResponse mapToResponse(
            MenuItem menuItem) {

        return new MenuItemResponse(
                menuItem.getId(),
                menuItem.getName(),
                menuItem.getDescription(),
                menuItem.getPrice(),
                menuItem.getImageUrl(),
                menuItem.getVegetarian(),
                menuItem.getAvailable(),
                menuItem.getStatus(),
                menuItem.getRestaurant().getId()
        );
    }
}