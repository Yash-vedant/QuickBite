import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  Restaurant
} from '../../../core/models/restaurant.model';

import {
  RestaurantService
} from '../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-create',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './restaurant-create.component.html'
})
export class RestaurantCreateComponent {

  private readonly restaurantService =
    inject(RestaurantService);

  private readonly router =
    inject(Router);

  form: Partial<Restaurant> = {
    name: '',
    description: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    imageUrl: ''
  };

  saving = false;
  errorMessage = '';

  createRestaurant(): void {
    if (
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
      .createRestaurant({
        ...this.form,
        name: this.form.name.trim(),
        address: this.form.address.trim()
      })
      .subscribe({
        next: restaurant => {
          this.saving = false;

          this.router.navigate([
            '/restaurant',
            restaurant.restaurantId
          ]);
        },
        error: error => {
          this.saving = false;
          this.errorMessage =
            error?.error?.message ||
            'Unable to create restaurant.';
        }
      });
  }
}