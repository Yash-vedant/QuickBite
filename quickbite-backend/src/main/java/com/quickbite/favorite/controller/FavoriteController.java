package com.quickbite.favorite.controller;

import com.quickbite.favorite.dto.FavoriteResponse;
import com.quickbite.favorite.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    @PostMapping("/{restaurantId}")
    public ResponseEntity<FavoriteResponse> addFavorite(
            @PathVariable UUID restaurantId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(favoriteService.addFavorite(restaurantId));
    }

    @GetMapping
    public ResponseEntity<List<FavoriteResponse>> getMyFavorites() {

        return ResponseEntity.ok(
                favoriteService.getMyFavorites()
        );
    }

    @GetMapping("/{restaurantId}/check")
    public ResponseEntity<Boolean> isFavorite(
            @PathVariable UUID restaurantId) {

        return ResponseEntity.ok(
                favoriteService.isFavorite(restaurantId)
        );
    }

    @DeleteMapping("/{restaurantId}")
    public ResponseEntity<Void> removeFavorite(
            @PathVariable UUID restaurantId) {

        favoriteService.removeFavorite(restaurantId);

        return ResponseEntity.noContent().build();
    }
}