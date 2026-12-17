import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Restaurant } from '../../../core/models/restaurant.model';
import { RestaurantService } from '../../../core/services/restaurant.service';

import { RestaurantCardComponent } from '../../../shared/components/restaurant-card/restaurant-card.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { PageLoaderComponent } from '../../../shared/components/page-loader/page-loader.component';

@Component({
  selector: 'app-featured-restaurants',
  standalone: true,
  imports: [
    RouterLink,
    RestaurantCardComponent,
    ErrorStateComponent,
    PageLoaderComponent
  ],
  templateUrl: './featured-restaurants.component.html',
  styleUrl: './featured-restaurants.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeaturedRestaurantsComponent implements OnInit {

  private readonly restaurantService = inject(RestaurantService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  restaurants: Restaurant[] = [];

  loading = true;
  error = false;

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {

    this.loading = true;
    this.error = false;

    this.cdr.markForCheck();

    this.restaurantService
      .getRestaurants()
      .subscribe({

        next: (restaurants) => {

          this.restaurants = (restaurants ?? [])
            .filter(
              restaurant =>
                restaurant.status === 'ACTIVE'
            )
            .slice(0, 3);

          this.loading = false;
          this.error = false;

          this.cdr.markForCheck();
        },

        error: (error) => {

          console.error(
            'Failed to load featured restaurants:',
            error
          );

          this.restaurants = [];
          this.loading = false;
          this.error = true;

          this.cdr.markForCheck();
        }
      });
  }

  openRestaurantMenu(
    restaurant: Restaurant
  ): void {

    if (!restaurant?.restaurantId) {
      return;
    }

    this.router.navigate([
      '/restaurants',
      restaurant.restaurantId,
      'menu'
    ]);
  }

  trackRestaurant(
    _index: number,
    restaurant: Restaurant
  ): string {
    return restaurant.restaurantId;
  }
}