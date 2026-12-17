package com.quickbite.restaurant.repository;

import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.entity.RestaurantStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RestaurantRepository
        extends JpaRepository<Restaurant, UUID> {

    List<Restaurant> findByStatus(
            RestaurantStatus status
    );

    @org.springframework.data.jpa.repository.Query("""
            select distinct r from Restaurant r left join MenuItem m on m.restaurant = r
            where r.status = :status and (lower(r.name) like :term or lower(r.description) like :term
              or lower(r.city) like :term or (m.available = true and lower(m.name) like :term))
            """)
    List<Restaurant> search(RestaurantStatus status, String term);

    List<Restaurant> findByOwnerId(UUID ownerId);

    long countByStatus(
            RestaurantStatus status
    );
}