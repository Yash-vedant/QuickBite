import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { Favorite } from '../../../core/models/favorite.model';
import { FavoriteService } from '../../../core/services/favorite.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css'
})
export class FavoritesComponent {

  private readonly favoriteService = inject(FavoriteService);

  readonly router = inject(Router);

  favorites: Favorite[] = [];

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadFavorites();
  }

  loadFavorites(): void {
    this.loading = true;
    this.errorMessage = '';

    this.favoriteService.getMyFavorites().subscribe({
      next: (favorites) => {
        this.favorites = favorites;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load your favorite restaurants.';

        this.loading = false;
      }
    });
  }

  openRestaurant(restaurantId: string): void {
    this.router.navigate([
      '/restaurants',
      restaurantId
    ]);
  }

  removeFavorite(restaurantId: string): void {
    this.favoriteService
      .removeFavorite(restaurantId)
      .subscribe({
        next: () => {
          this.favorites =
            this.favorites.filter(
              favorite =>
                favorite.restaurantId !==
                restaurantId
            );
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to remove this restaurant from favorites.';
        }
      });
  }
}