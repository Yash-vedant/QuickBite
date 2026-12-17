import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { Restaurant } from '../../../core/models/restaurant.model';
import { RestaurantService } from '../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-details',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './restaurant-details.component.html',
  styleUrl: './restaurant-details.component.css'
})
export class RestaurantDetailsComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly restaurantService = inject(RestaurantService);

  restaurant: Restaurant | null = null;

  loading = true;
  error = false;

  ngOnInit(): void {
    const restaurantId =
      this.route.snapshot.paramMap.get('restaurantId');

    if (!restaurantId) {
      this.loading = false;
      this.error = true;
      return;
    }

    this.loadRestaurant(restaurantId);
  }

  loadRestaurant(restaurantId: string): void {
    this.loading = true;
    this.error = false;

    this.restaurantService
      .getRestaurant(restaurantId)
      .subscribe({
        next: (restaurant) => {
          this.restaurant = restaurant;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = true;
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/restaurants']);
  }

  viewMenu(): void {
    if (!this.restaurant) {
      return;
    }

    this.router.navigate([
      '/restaurants',
      this.restaurant.restaurantId,
      'menu'
    ]);
  }

  getRestaurantImage(): string {
    return this.restaurant?.imageUrl ||
      '/assets/images/restaurants/restaurant-08.jpg.jpg';
  }
}