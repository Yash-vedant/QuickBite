package com.quickbite.restaurant.controller;

import com.quickbite.restaurant.dto.CreateRestaurantRequest;
import com.quickbite.restaurant.dto.RestaurantResponse;
import com.quickbite.restaurant.service.RestaurantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    private final RestaurantService restaurantService;

    @PostMapping
    public ResponseEntity<RestaurantResponse> createRestaurant(
            @Valid @RequestBody CreateRestaurantRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(restaurantService.createRestaurant(request));
    }

    @GetMapping
    public ResponseEntity<List<RestaurantResponse>> getAllRestaurants(
            @RequestParam(defaultValue = "") String q) {
        if (!q.isBlank()) return ResponseEntity.ok(restaurantService.search(q));

        return ResponseEntity.ok(
                restaurantService.getAllRestaurants()
        );
    }

    @GetMapping("/mine")
    public List<RestaurantResponse> mine() {
        return restaurantService.getMine();
    }

    @GetMapping("/{restaurantId}")
    public ResponseEntity<RestaurantResponse> getRestaurantById(
            @PathVariable UUID restaurantId) {

        return ResponseEntity.ok(
                restaurantService.getRestaurantById(restaurantId)
        );
    }

    @PutMapping("/{restaurantId}")
    public ResponseEntity<RestaurantResponse> updateRestaurant(
            @PathVariable UUID restaurantId,
            @Valid @RequestBody CreateRestaurantRequest request) {

        return ResponseEntity.ok(
                restaurantService.updateRestaurant(
                        restaurantId,
                        request
                )
        );
    }

    @DeleteMapping("/{restaurantId}")
    public ResponseEntity<Void> deleteRestaurant(
            @PathVariable UUID restaurantId) {

        restaurantService.deleteRestaurant(restaurantId);

        return ResponseEntity.noContent().build();
    }
}