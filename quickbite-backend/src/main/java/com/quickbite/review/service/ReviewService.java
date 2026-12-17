package com.quickbite.review.service;

import com.quickbite.review.dto.CreateReviewRequest;
import com.quickbite.review.dto.ReviewResponse;

import java.util.List;
import java.util.UUID;

public interface ReviewService {

    ReviewResponse createReview(CreateReviewRequest request);

    List<ReviewResponse> getRestaurantReviews(UUID restaurantId);

    Double getRestaurantAverageRating(UUID restaurantId);

    ReviewResponse updateReview(
            UUID reviewId,
            CreateReviewRequest request
    );

    void deleteReview(UUID reviewId);
}