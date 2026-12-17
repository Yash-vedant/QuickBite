package com.quickbite.review.service.impl;

import com.quickbite.order.entity.OrderStatus;
import com.quickbite.order.repository.OrderRepository;
import com.quickbite.restaurant.entity.Restaurant;
import com.quickbite.restaurant.repository.RestaurantRepository;
import com.quickbite.review.dto.CreateReviewRequest;
import com.quickbite.review.dto.ReviewResponse;
import com.quickbite.review.entity.Review;
import com.quickbite.review.repository.ReviewRepository;
import com.quickbite.review.service.ReviewService;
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
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Override
    @Transactional
    public ReviewResponse createReview(
            CreateReviewRequest request) {

        User customer = getLoggedInUser();

        Restaurant restaurant = restaurantRepository
                .findById(request.getRestaurantId())
                .orElseThrow(() ->
                        new RuntimeException("Restaurant not found"));

        boolean hasDeliveredOrder =
                orderRepository.existsByCustomerIdAndRestaurantIdAndStatus(
                        customer.getId(),
                        restaurant.getId(),
                        OrderStatus.DELIVERED
                );

        if (!hasDeliveredOrder) {
            throw new RuntimeException(
                    "You can review a restaurant only after a delivered order"
            );
        }

        if (reviewRepository
                .findByCustomerIdAndRestaurantId(
                        customer.getId(),
                        restaurant.getId()
                )
                .isPresent()) {

            throw new RuntimeException(
                    "You have already reviewed this restaurant"
            );
        }

        Review review = new Review();

        review.setCustomer(customer);
        review.setRestaurant(restaurant);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapToResponse(
                reviewRepository.save(review)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getRestaurantReviews(
            UUID restaurantId) {

        if (!restaurantRepository.existsById(restaurantId)) {
            throw new RuntimeException("Restaurant not found");
        }

        return reviewRepository
                .findByRestaurantIdOrderByCreatedAtDesc(restaurantId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Double getRestaurantAverageRating(
            UUID restaurantId) {

        if (!restaurantRepository.existsById(restaurantId)) {
            throw new RuntimeException("Restaurant not found");
        }

        Double average =
                reviewRepository
                        .findAverageRatingByRestaurantId(restaurantId);

        return average != null ? average : 0.0;
    }

    @Override
    @Transactional
    public ReviewResponse updateReview(
            UUID reviewId,
            CreateReviewRequest request) {

        User customer = getLoggedInUser();

        Review review = getReview(reviewId);

        if (!review.getCustomer()
                .getId()
                .equals(customer.getId())) {

            throw new RuntimeException(
                    "You are not allowed to update this review"
            );
        }

        if (!review.getRestaurant()
                .getId()
                .equals(request.getRestaurantId())) {

            throw new RuntimeException(
                    "Restaurant cannot be changed"
            );
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapToResponse(
                reviewRepository.save(review)
        );
    }

    @Override
    @Transactional
    public void deleteReview(UUID reviewId) {

        User customer = getLoggedInUser();

        Review review = getReview(reviewId);

        if (!review.getCustomer()
                .getId()
                .equals(customer.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this review"
            );
        }

        reviewRepository.delete(review);
    }

    private Review getReview(UUID reviewId) {

        return reviewRepository
                .findById(reviewId)
                .orElseThrow(() ->
                        new RuntimeException("Review not found"));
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

    private ReviewResponse mapToResponse(
            Review review) {

        return new ReviewResponse(
                review.getId(),
                review.getCustomer().getId(),
                review.getCustomer().getFirstName()
                        + " "
                        + review.getCustomer().getLastName(),
                review.getRestaurant().getId(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}