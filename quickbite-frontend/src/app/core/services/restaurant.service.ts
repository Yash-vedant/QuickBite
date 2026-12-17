import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Restaurant } from '../models/restaurant.model';

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/restaurants';

  getRestaurants(q = ""): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.apiUrl, { params: { q } });
  }

  getRestaurant(restaurantId: string): Observable<Restaurant> {
    return this.http.get<Restaurant>(
      `${this.apiUrl}/${restaurantId}`
    );
  }

  createRestaurant(
    restaurant: Partial<Restaurant>
  ): Observable<Restaurant> {
    return this.http.post<Restaurant>(
      this.apiUrl,
      restaurant
    );
  }

  updateRestaurant(
    restaurantId: string,
    restaurant: Partial<Restaurant>
  ): Observable<Restaurant> {
    return this.http.put<Restaurant>(
      `${this.apiUrl}/${restaurantId}`,
      restaurant
    );
  }

  deleteRestaurant(restaurantId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${restaurantId}`
    );
  }
}