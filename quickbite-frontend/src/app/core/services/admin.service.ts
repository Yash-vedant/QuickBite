import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AdminRestaurant,
  AdminRestaurantStatus,
  AdminUser,
  AdminUserStatus
} from '../models/admin.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/admin';

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(
      `${this.apiUrl}/users`
    );
  }

  updateUserStatus(
    userId: string,
    status: AdminUserStatus
  ): Observable<AdminUser> {
    return this.http.patch<AdminUser>(
      `${this.apiUrl}/users/${userId}/status`,
      { status }
    );
  }

  getRestaurants(): Observable<AdminRestaurant[]> {
    return this.http.get<AdminRestaurant[]>(
      `${this.apiUrl}/restaurants`
    );
  }

  updateRestaurantStatus(
    restaurantId: string,
    status: AdminRestaurantStatus
  ): Observable<AdminRestaurant> {
    return this.http.patch<AdminRestaurant>(
      `${this.apiUrl}/restaurants/${restaurantId}/status`,
      { status }
    );
  }
}