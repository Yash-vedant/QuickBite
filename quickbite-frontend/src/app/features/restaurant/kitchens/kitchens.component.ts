import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
  <main class="min-h-screen bg-[#f4f1e9] p-6">
    <section class="mx-auto max-w-5xl py-8">
      <h1 class="text-3xl font-black text-quickbite-900">My restaurants</h1>
      <p class="my-4 text-gray-600">Select a restaurant to manage its menu and orders.</p>
      @for (r of kitchens; track r.restaurantId) {
        <article class="mb-4 rounded-3xl bg-white p-6 shadow-sm">
          <h2 class="text-xl font-bold">{{r.name}}</h2>
          <p class="my-2 text-sm text-gray-500">{{r.city}} · {{r.status}}</p>
          <nav class="flex flex-wrap gap-5 font-bold text-quickbite-700">
            <a [routerLink]="[r.restaurantId]">Overview</a>
            <a [routerLink]="[r.restaurantId,'orders']">Orders</a>
            <a [routerLink]="[r.restaurantId,'menu']">Menu</a>
            <a [routerLink]="[r.restaurantId,'settings']">Settings</a>
          </nav>
        </article>
      } @empty { <p class="mb-6">{{message}}</p> }
      <a routerLink="create" class="font-bold text-quickbite-700">+ Add restaurant</a>
    </section>
  </main>`
})
export class KitchensComponent {
  kitchens: Restaurant[] = [];
  message = 'Loading restaurants…';
  constructor() {
    inject(HttpClient).get<Restaurant[]>('/api/restaurants/mine').subscribe({
      next: data => { this.kitchens = data; this.message = 'Add your first restaurant below.'; },
      error: () => this.message = 'Could not load restaurants. Please sign in again.'
    });
  }
}
