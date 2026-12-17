import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  Review
} from '../../../core/models/review.model';

import {
  CreateReviewRequest,
  ReviewService
} from '../../../core/services/review.service';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent {

  private readonly route =
    inject(ActivatedRoute);

  private readonly reviewService =
    inject(ReviewService);

  restaurantId = '';

  reviews: Review[] = [];

  averageRating = 0;

  loading = true;
  errorMessage = '';

  rating = 0;
  comment = '';

  editingReviewId = '';

  submitting = false;

  ngOnInit(): void {

    this.restaurantId =
      this.route.snapshot.paramMap.get('id') ||
      this.route.snapshot.queryParamMap.get('restaurantId') ||
      '';

    if (!this.restaurantId) {
      this.loading = false;
      this.errorMessage =
        'Restaurant ID is missing.';
      return;
    }

    this.loadReviews();
  }

  loadReviews(): void {

    this.loading = true;
    this.errorMessage = '';

    this.reviewService
      .getRestaurantReviews(this.restaurantId)
      .subscribe({
        next: reviews => {
          this.reviews = reviews;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load reviews.';

          this.loading = false;
        }
      });

    this.reviewService
      .getAverageRating(this.restaurantId)
      .subscribe({
        next: rating => {
          this.averageRating =
            Number(rating) || 0;
        }
      });
  }

  selectRating(value: number): void {
    this.rating = value;
  }

  submitReview(): void {

    if (
      this.rating < 1 ||
      this.rating > 5
    ) {
      this.errorMessage =
        'Please select a rating from 1 to 5.';
      return;
    }

    const request: CreateReviewRequest = {
      restaurantId: this.restaurantId,
      rating: this.rating,
      comment:
        this.comment.trim() || undefined
    };

    this.submitting = true;
    this.errorMessage = '';

    const operation =
      this.editingReviewId
        ? this.reviewService.updateReview(
            this.editingReviewId,
            request
          )
        : this.reviewService.createReview(
            request
          );

    operation.subscribe({
      next: () => {

        this.submitting = false;

        this.rating = 0;
        this.comment = '';
        this.editingReviewId = '';

        this.loadReviews();
      },

      error: error => {

        this.submitting = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to save review.';
      }
    });
  }

  editReview(review: Review): void {

    this.editingReviewId =
      review.reviewId;

    this.rating = review.rating;

    this.comment =
      review.comment || '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  cancelEdit(): void {

    this.editingReviewId = '';
    this.rating = 0;
    this.comment = '';
  }

  deleteReview(review: Review): void {

    if (
      !window.confirm(
        'Delete this review?'
      )
    ) {
      return;
    }

    this.reviewService
      .deleteReview(review.reviewId)
      .subscribe({
        next: () => {
          this.loadReviews();
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to delete review.';
        }
      });
  }

  get stars(): number[] {
    return [1, 2, 3, 4, 5];
  }
}