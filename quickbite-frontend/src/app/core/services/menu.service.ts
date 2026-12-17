import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MenuItem } from '../models/menu-item.model';

export interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  vegetarian: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api';

  createMenuItem(
    restaurantId: string,
    request: CreateMenuItemRequest
  ): Observable<MenuItem> {

    return this.http.post<MenuItem>(
      `${this.apiUrl}/restaurants/${restaurantId}/menu`,
      request
    );
  }

  getRestaurantMenu(
    restaurantId: string
  ): Observable<MenuItem[]> {

    return this.http.get<MenuItem[]>(
      `${this.apiUrl}/restaurants/${restaurantId}/menu`
    );
  }

  getAvailableMenu(
    restaurantId: string
  ): Observable<MenuItem[]> {

    return this.http.get<MenuItem[]>(
      `${this.apiUrl}/restaurants/${restaurantId}/menu/available`
    );
  }

  getMenuItem(menuItemId: string): Observable<MenuItem> {
    return this.http.get<MenuItem>(
      `${this.apiUrl}/menu/${menuItemId}`
    );
  }

  updateMenuItem(
    menuItemId: string,
    request: CreateMenuItemRequest
  ): Observable<MenuItem> {

    return this.http.put<MenuItem>(
      `${this.apiUrl}/menu/${menuItemId}`,
      request
    );
  }

  updateAvailability(
    menuItemId: string,
    available: boolean
  ): Observable<MenuItem> {

    const params = new HttpParams()
      .set('available', available);

    return this.http.patch<MenuItem>(
      `${this.apiUrl}/menu/${menuItemId}/availability`,
      null,
      { params }
    );
  }

  deleteMenuItem(menuItemId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/menu/${menuItemId}`
    );
  }
}