package com.quickbite.review.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class ReviewResponse {

    private UUID reviewId;
    private UUID customerId;
    private String customerName;
    private UUID restaurantId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}