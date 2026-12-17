import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AdminService } from '../../../core/services/admin.service';
import {
  AdminRestaurant,
  AdminRestaurantStatus
} from '../../../core/models/admin.model';

@Component({
  selector: 'app-restaurants',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule
  ],
  templateUrl: './restaurants.component.html',
  styleUrl: './restaurants.component.css'
})
export class RestaurantsComponent {

  private readonly adminService = inject(AdminService);
  private readonly snackBar = inject(MatSnackBar);

  restaurants: AdminRestaurant[] = [];

  loading = true;
  errorMessage = '';

  searchTerm = '';
  selectedStatus: AdminRestaurantStatus | 'ALL' = 'ALL';

  readonly statuses:
    (AdminRestaurantStatus | 'ALL')[] = [
      'ALL',
      'PENDING',
      'ACTIVE',
      'INACTIVE',
      'BLOCKED'
    ];

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getRestaurants().subscribe({
      next: restaurants => {
        this.restaurants = restaurants;
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load restaurants.';

        this.loading = false;
      }
    });
  }

  get filteredRestaurants(): AdminRestaurant[] {
    const search =
      this.searchTerm.trim().toLowerCase();

    return this.restaurants.filter(
      restaurant => {

        const matchesSearch =
          !search ||
          restaurant.name
            .toLowerCase()
            .includes(search) ||
          (restaurant.city || '')
            .toLowerCase()
            .includes(search) ||
          (restaurant.ownerName || '')
            .toLowerCase()
            .includes(search) ||
          (restaurant.ownerEmail || '')
            .toLowerCase()
            .includes(search);

        const matchesStatus =
          this.selectedStatus === 'ALL' ||
          restaurant.status ===
            this.selectedStatus;

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );
  }

  updateStatus(
    restaurant: AdminRestaurant,
    status: AdminRestaurantStatus
  ): void {
    if (restaurant.status === status) {
      return;
    }

    this.adminService
      .updateRestaurantStatus(
        restaurant.restaurantId,
        status
      )
      .subscribe({
        next: updatedRestaurant => {
          const index =
            this.restaurants.findIndex(
              item =>
                item.restaurantId ===
                updatedRestaurant.restaurantId
            );

          if (index !== -1) {
            this.restaurants[index] =
              updatedRestaurant;

            this.restaurants = [
              ...this.restaurants
            ];
          }

          this.snackBar.open(
            'Restaurant status updated.',
            'Close',
            { duration: 2500 }
          );
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to update restaurant status.';
        }
      });
  }

  getStatusLabel(
    status: AdminRestaurantStatus
  ): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }

  getStatusClasses(
    status: AdminRestaurantStatus
  ): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700';

      case 'PENDING':
        return 'bg-amber-50 text-amber-700';

      case 'INACTIVE':
        return 'bg-gray-100 text-gray-600';

      case 'BLOCKED':
        return 'bg-red-50 text-red-700';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }
}