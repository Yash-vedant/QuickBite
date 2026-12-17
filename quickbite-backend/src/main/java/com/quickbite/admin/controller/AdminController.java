package com.quickbite.admin.controller;

import com.quickbite.admin.dto.AdminRestaurantResponse;
import com.quickbite.admin.dto.AdminUserResponse;
import com.quickbite.admin.dto.UpdateRestaurantStatusRequest;
import com.quickbite.admin.dto.UpdateUserStatusRequest;
import com.quickbite.admin.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getAllUsers() {

        return ResponseEntity.ok(
                adminService.getAllUsers()
        );
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<AdminUserResponse> updateUserStatus(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateUserStatusRequest request) {

        return ResponseEntity.ok(
                adminService.updateUserStatus(
                        userId,
                        request
                )
        );
    }

    @GetMapping("/restaurants")
    public ResponseEntity<List<AdminRestaurantResponse>>
    getAllRestaurants() {

        return ResponseEntity.ok(
                adminService.getAllRestaurants()
        );
    }

    @PatchMapping("/restaurants/{restaurantId}/status")
    public ResponseEntity<AdminRestaurantResponse>
    updateRestaurantStatus(
            @PathVariable UUID restaurantId,
            @Valid @RequestBody UpdateRestaurantStatusRequest request) {

        return ResponseEntity.ok(
                adminService.updateRestaurantStatus(
                        restaurantId,
                        request
                )
        );
    }
}