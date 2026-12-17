package com.quickbite.menu.controller;

import com.quickbite.menu.dto.CreateMenuItemRequest;
import com.quickbite.menu.dto.MenuItemResponse;
import com.quickbite.menu.service.MenuItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MenuItemController {

    private final MenuItemService menuItemService;

    @PostMapping("/restaurants/{restaurantId}/menu")
    public ResponseEntity<MenuItemResponse> createMenuItem(
            @PathVariable UUID restaurantId,
            @Valid @RequestBody CreateMenuItemRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(menuItemService.createMenuItem(
                        restaurantId,
                        request
                ));
    }

    @GetMapping("/restaurants/{restaurantId}/menu")
    public ResponseEntity<List<MenuItemResponse>> getRestaurantMenu(
            @PathVariable UUID restaurantId) {

        return ResponseEntity.ok(
                menuItemService.getRestaurantMenu(restaurantId)
        );
    }

    @GetMapping("/restaurants/{restaurantId}/menu/available")
    public ResponseEntity<List<MenuItemResponse>> getAvailableMenu(
            @PathVariable UUID restaurantId) {

        return ResponseEntity.ok(
                menuItemService.getAvailableMenu(restaurantId)
        );
    }

    @GetMapping("/menu/{menuItemId}")
    public ResponseEntity<MenuItemResponse> getMenuItem(
            @PathVariable UUID menuItemId) {

        return ResponseEntity.ok(
                menuItemService.getMenuItemById(menuItemId)
        );
    }

    @PutMapping("/menu/{menuItemId}")
    public ResponseEntity<MenuItemResponse> updateMenuItem(
            @PathVariable UUID menuItemId,
            @Valid @RequestBody CreateMenuItemRequest request) {

        return ResponseEntity.ok(
                menuItemService.updateMenuItem(
                        menuItemId,
                        request
                )
        );
    }

    @PatchMapping("/menu/{menuItemId}/availability")
    public ResponseEntity<MenuItemResponse> updateAvailability(
            @PathVariable UUID menuItemId,
            @RequestParam Boolean available) {

        return ResponseEntity.ok(
                menuItemService.updateAvailability(
                        menuItemId,
                        available
                )
        );
    }

    @DeleteMapping("/menu/{menuItemId}")
    public ResponseEntity<Void> deleteMenuItem(
            @PathVariable UUID menuItemId) {

        menuItemService.deleteMenuItem(menuItemId);

        return ResponseEntity.noContent().build();
    }
}