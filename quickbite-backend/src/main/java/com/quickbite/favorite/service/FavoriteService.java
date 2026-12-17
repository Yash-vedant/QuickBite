package com.quickbite.favorite.service;

import com.quickbite.favorite.dto.FavoriteResponse;

import java.util.List;
import java.util.UUID;

public interface FavoriteService {

    FavoriteResponse addFavorite(UUID restaurantId);

    List<FavoriteResponse> getMyFavorites();

    boolean isFavorite(UUID restaurantId);

    void removeFavorite(UUID restaurantId);
}