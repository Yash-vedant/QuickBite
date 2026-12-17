import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Favorite } from '../models/favorite.model';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/favorites';

  addFavorite(restaurantId: string): Observable<Favorite> {
    return this.http.post<Favorite>(
      `${this.apiUrl}/${restaurantId}`,
      {}
    );
  }

  getMyFavorites(): Observable<Favorite[]> {
    return this.http.get<Favorite[]>(
      this.apiUrl
    );
  }

  isFavorite(restaurantId: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${this.apiUrl}/${restaurantId}/check`
    );
  }

  removeFavorite(restaurantId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${restaurantId}`
    );
  }
}