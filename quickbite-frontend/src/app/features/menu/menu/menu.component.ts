import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { MenuItem } from '../../../core/models/menu-item.model';
import { Restaurant } from '../../../core/models/restaurant.model';

import { MenuService } from '../../../core/services/menu.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

import { FoodCardComponent } from '../../../shared/components/food-card/food-card.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatSnackBarModule,
    FoodCardComponent
  ],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css'
})
export class MenuComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly menuService = inject(MenuService);
  private readonly restaurantService = inject(RestaurantService);
  private readonly cartService = inject(CartService);
  private readonly snackBar = inject(MatSnackBar);

  restaurant: Restaurant | null = null;
  menuItems: MenuItem[] = [];

  loading = true;
  error = false;

  showAvailableOnly = true;
  selectedCategory = 'ALL';

  private restaurantId = '';

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {

      const restaurantId = params.get('restaurantId');

      if (!restaurantId) {
        this.restaurant = null;
        this.menuItems = [];
        this.loading = false;
        this.error = true;
        return;
      }

      this.restaurantId = restaurantId;

      this.loadRestaurant(restaurantId);
      this.loadMenu(restaurantId);
    });
  }

  private loadRestaurant(restaurantId: string): void {

    this.restaurantService
      .getRestaurant(restaurantId)
      .subscribe({

        next: (restaurant) => {
          this.restaurant = restaurant;
        },

        error: () => {
          this.restaurant = null;
        }
      });
  }

  private loadMenu(restaurantId: string): void {

    this.loading = true;
    this.error = false;

    const request = this.showAvailableOnly
      ? this.menuService.getAvailableMenu(restaurantId)
      : this.menuService.getRestaurantMenu(restaurantId);

    request.subscribe({

      next: (items) => {

        this.menuItems = Array.isArray(items)
          ? items
          : [];

        this.loading = false;
      },

      error: (error) => {

        console.error(
          'Failed to load restaurant menu:',
          error
        );

        this.menuItems = [];
        this.loading = false;
        this.error = true;
      }
    });
  }

  reloadMenu(): void {

    if (this.restaurantId) {
      this.loadMenu(this.restaurantId);
    }
  }

  toggleAvailabilityFilter(): void {

    this.showAvailableOnly = !this.showAvailableOnly;

    if (this.restaurantId) {
      this.loadMenu(this.restaurantId);
    }
  }

  get filteredMenuItems(): MenuItem[] {

    if (this.selectedCategory === 'ALL') {
      return this.menuItems;
    }

    return this.menuItems;
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  private auth = inject(AuthService);
  addToCart(item: MenuItem): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService
      .addToCart({
        menuItemId: item.menuItemId,
        quantity: 1
      })
      .subscribe({

        next: () => {

          this.snackBar
            .open(
              `${item.name} added to your cart`,
              'View cart',
              {
                duration: 3500,
                horizontalPosition: 'right',
                verticalPosition: 'bottom'
              }
            )
            .onAction()
            .subscribe(() => {
              this.router.navigate(['/customer/cart']);
            });
        },

        error: (error) => {

          const message =
            error?.error?.message ||
            'Unable to add this item to your cart';

          this.snackBar.open(
            message,
            'Close',
            {
              duration: 3500,
              horizontalPosition: 'right',
              verticalPosition: 'bottom'
            }
          );
        }
      });
  }

  goBack(): void {

    if (this.restaurantId) {
      this.router.navigate([
        '/restaurants',
        this.restaurantId
      ]);

      return;
    }

    this.router.navigate(['/restaurants']);
  }

  openCart(): void {
    this.router.navigate(['/customer/cart']);
  }

  get restaurantImage(): string {

    return this.restaurant?.imageUrl ||
      '/assets/images/restaurants/restaurant-08.jpg.jpg';
  }

  trackByMenuItem(
    _index: number,
    item: MenuItem
  ): string {
    return item.menuItemId;
  }
}