import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Review } from '../models/review.model';

export interface CreateReviewRequest {
  restaurantId: string;
  rating: number;
  comment?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/reviews';

  createReview(
    request: CreateReviewRequest
  ): Observable<Review> {

    return this.http.post<Review>(
      this.apiUrl,
      request
    );
  }

  getRestaurantReviews(
    restaurantId: string
  ): Observable<Review[]> {

    return this.http.get<Review[]>(
      `${this.apiUrl}/restaurant/${restaurantId}`
    );
  }

  getAverageRating(
    restaurantId: string
  ): Observable<number> {

    return this.http.get<number>(
      `${this.apiUrl}/restaurant/${restaurantId}/rating`
    );
  }

  updateReview(
    reviewId: string,
    request: CreateReviewRequest
  ): Observable<Review> {

    return this.http.put<Review>(
      `${this.apiUrl}/${reviewId}`,
      request
    );
  }

  deleteReview(reviewId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${reviewId}`
    );
  }
}