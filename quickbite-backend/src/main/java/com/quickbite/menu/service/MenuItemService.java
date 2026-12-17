package com.quickbite.menu.service;

import com.quickbite.menu.dto.CreateMenuItemRequest;
import com.quickbite.menu.dto.MenuItemResponse;

import java.util.List;
import java.util.UUID;

public interface MenuItemService {

    MenuItemResponse createMenuItem(
            UUID restaurantId,
            CreateMenuItemRequest request
    );

    List<MenuItemResponse> getRestaurantMenu(UUID restaurantId);

    List<MenuItemResponse> getAvailableMenu(UUID restaurantId);

    MenuItemResponse getMenuItemById(UUID menuItemId);

    MenuItemResponse updateMenuItem(
            UUID menuItemId,
            CreateMenuItemRequest request
    );

    void deleteMenuItem(UUID menuItemId);

    MenuItemResponse updateAvailability(
            UUID menuItemId,
            Boolean available
    );
}