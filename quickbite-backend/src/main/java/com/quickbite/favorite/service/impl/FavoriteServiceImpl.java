package com.quickbite.favorite.service.impl;

import com.quickbite.favorite.dto.FavoriteResponse;
import com.quickbite.favorite.entity.Favorite;
import com.quickbite.favorite.repository.FavoriteRepository;
import com.quickbite.favorite.service.FavoriteService;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FavoriteServiceImpl implements FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public FavoriteResponse addFavorite(UUID restaurantId) {

        User user = getLoggedInUser();

        Restaurant restaurant = restaurantRepository
                .findById(restaurantId)
                .orElseThrow(() ->
                        new RuntimeException("Restaurant not found"));

        if (favoriteRepository.existsByUserIdAndRestaurantId(
                user.getId(),
                restaurantId)) {

            throw new RuntimeException(
                    "Restaurant is already in favorites"
            );
        }

        Favorite favorite = new Favorite();

        favorite.setUser(user);
        favorite.setRestaurant(restaurant);

        return mapToResponse(
                favoriteRepository.save(favorite)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<FavoriteResponse> getMyFavorites() {

        User user = getLoggedInUser();

        return favoriteRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isFavorite(UUID restaurantId) {

        User user = getLoggedInUser();

        return favoriteRepository.existsByUserIdAndRestaurantId(
                user.getId(),
                restaurantId
        );
    }

    @Override
    @Transactional
    public void removeFavorite(UUID restaurantId) {

        User user = getLoggedInUser();

        Favorite favorite = favoriteRepository
                .findByUserIdAndRestaurantId(
                        user.getId(),
                        restaurantId
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Restaurant is not in favorites"
                        ));

        favoriteRepository.delete(favorite);
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    private FavoriteResponse mapToResponse(
            Favorite favorite) {

        Restaurant restaurant = favorite.getRestaurant();

        return new FavoriteResponse(
                favorite.getId(),
                restaurant.getId(),
                restaurant.getName(),
                restaurant.getImageUrl(),
                restaurant.getCity()
        );
    }
}