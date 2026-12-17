import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  Restaurant
} from '../../../core/models/restaurant.model';

import {
  RestaurantService
} from '../../../core/services/restaurant.service';

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-restaurant-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './restaurant-settings.component.html'
})
export class RestaurantSettingsComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly restaurantService =
    inject(RestaurantService);
  private readonly authService =
    inject(AuthService);

  restaurant: Restaurant | null = null;

  saving = false;
  loading = true;
  errorMessage = '';

  form: Partial<Restaurant> = {};

  ngOnInit(): void {
    const restaurantId =
      this.route.snapshot.paramMap.get('restaurantId');

    if (restaurantId) {
      this.loadRestaurant(restaurantId);
      return;
    }

    this.findOwnerRestaurant();
  }

  private loadRestaurant(
    restaurantId: string
  ): void {
    this.loading = true;

    this.restaurantService
      .getRestaurant(restaurantId)
      .subscribe({
        next: restaurant => {
          this.setRestaurant(restaurant);
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load restaurant.';
          this.loading = false;
        }
      });
  }

  private findOwnerRestaurant(): void {
    const user = this.authService.getUser();

    if (!user) {
      this.errorMessage =
        'User information is unavailable.';
      this.loading = false;
      return;
    }

    this.restaurantService
      .getRestaurants()
      .subscribe({
        next: restaurants => {
          const restaurant =
            restaurants.find(
              item => item.ownerId === user.id
            );

          if (!restaurant) {
            this.errorMessage =
              'No restaurant is linked to your account.';
            this.loading = false;
            return;
          }

          this.setRestaurant(restaurant);
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load restaurant.';
          this.loading = false;
        }
      });
  }

  private setRestaurant(
    restaurant: Restaurant
  ): void {
    this.restaurant = restaurant;

    this.form = {
      name: restaurant.name,
      description: restaurant.description || '',
      address: restaurant.address,
      city: restaurant.city || '',
      state: restaurant.state || '',
      pincode: restaurant.pincode || '',
      phone: restaurant.phone || '',
      imageUrl: restaurant.imageUrl || ''
    };

    this.loading = false;
  }

  save(): void {
    if (
      !this.restaurant ||
      !this.form.name?.trim() ||
      !this.form.address?.trim()
    ) {
      this.errorMessage =
        'Restaurant name and address are required.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    this.restaurantService
      .updateRestaurant(
        this.restaurant.restaurantId,
        {
          ...this.form,
          name: this.form.name.trim(),
          address: this.form.address.trim()
        }
      )
      .subscribe({
        next: restaurant => {
          this.setRestaurant(restaurant);
          this.saving = false;
        },
        error: error => {
          this.saving = false;
          this.errorMessage =
            error?.error?.message ||
            'Unable to update restaurant.';
        }
      });
  }

  openDashboard(): void {
    if (!this.restaurant) {
      return;
    }

    this.router.navigate([
      '/restaurant',
      this.restaurant.restaurantId
    ]);
  }
}