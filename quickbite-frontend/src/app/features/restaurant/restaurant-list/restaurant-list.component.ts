import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { Restaurant } from '../../../core/models/restaurant.model';
import { RestaurantService } from '../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './restaurant-list.component.html',
  styleUrl: './restaurant-list.component.css'
})
export class RestaurantListComponent implements OnInit {

  private readonly restaurantService = inject(RestaurantService);
  private readonly router = inject(Router);

  private query = inject(ActivatedRoute).snapshot.queryParamMap;
  term = this.query.get('q') || this.query.get('category') || '';
  restaurants: Restaurant[] = [];
  loading = true;
  error = false;

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.loading = true;
    this.error = false;

    const categories: Record<string,string> = {Burgers:'Burger', Chinese:'Noodles', Desserts:'Dessert'};
    this.error = false;
    this.restaurantService.getRestaurants(categories[this.term] || this.term).subscribe({
      next: (restaurants) => {
        this.restaurants = restaurants;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  viewRestaurant(restaurantId: string): void {
    this.router.navigate(['/restaurants', restaurantId]);
  }

  getRestaurantImage(restaurant: Restaurant): string {
    return restaurant.imageUrl ||
      '/assets/images/restaurants/restaurant-08.jpg.jpg';
  }

  trackByRestaurant(
    _index: number,
    restaurant: Restaurant
  ): string {
    return restaurant.restaurantId;
  }
}