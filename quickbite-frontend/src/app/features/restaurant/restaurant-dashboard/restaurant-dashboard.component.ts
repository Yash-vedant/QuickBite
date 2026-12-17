import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { Restaurant } from '../../../core/models/restaurant.model';
import { MenuItem } from '../../../core/models/menu-item.model';
import { Order, OrderStatus } from '../../../core/models/order.model';

import { RestaurantService } from '../../../core/services/restaurant.service';
import { MenuService } from '../../../core/services/menu.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-restaurant-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './restaurant-dashboard.component.html',
  styleUrl: './restaurant-dashboard.component.css'
})
export class RestaurantDashboardComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly restaurantService = inject(RestaurantService);
  private readonly menuService = inject(MenuService);
  private readonly orderService = inject(OrderService);

  restaurant: Restaurant | null = null;
  menuItems: MenuItem[] = [];
  orders: Order[] = [];

  loading = true;
  error = false;

  readonly activeStatuses: OrderStatus[] = [
    'PLACED',
    'CONFIRMED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'OUT_FOR_DELIVERY'
  ];

  ngOnInit(): void {
    const restaurantId =
      this.route.snapshot.paramMap.get('restaurantId');

    if (!restaurantId) {
      this.loading = false;
      this.error = true;
      return;
    }

    this.loadDashboard(restaurantId);
  }

  loadDashboard(restaurantId: string): void {
    this.loading = true;
    this.error = false;

    this.restaurantService.getRestaurant(restaurantId).subscribe({
      next: (restaurant) => {
        this.restaurant = restaurant;
        this.loadMenu(restaurantId);
        this.loadOrders(restaurantId);
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  private loadMenu(restaurantId: string): void {
    this.menuService.getRestaurantMenu(restaurantId).subscribe({
      next: (items) => {
        this.menuItems = items;
        this.finishLoading();
      },
      error: () => {
        this.menuItems = [];
        this.finishLoading();
      }
    });
  }

  private loadOrders(restaurantId: string): void {
    this.orderService.getRestaurantOrders(restaurantId).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.finishLoading();
      },
      error: () => {
        this.orders = [];
        this.finishLoading();
      }
    });
  }

  private finishLoading(): void {
    if (this.restaurant) {
      this.loading = false;
    }
  }

  get activeOrders(): Order[] {
    return this.orders.filter(order =>
      this.activeStatuses.includes(order.status)
    );
  }

  get completedOrders(): Order[] {
    return this.orders.filter(order =>
      order.status === 'DELIVERED'
    );
  }

  get cancelledOrders(): Order[] {
    return this.orders.filter(order =>
      order.status === 'CANCELLED'
    );
  }

  get availableMenuItems(): number {
    return this.menuItems.filter(item => item.available).length;
  }

  get unavailableMenuItems(): number {
    return this.menuItems.filter(item => !item.available).length;
  }

  get totalRevenue(): number {
    return this.completedOrders.reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );
  }

  updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): void {
    this.orderService.updateOrderStatus(
      orderId,
      status
    ).subscribe({
      next: (updatedOrder) => {
        this.orders = this.orders.map(order =>
          order.orderId === updatedOrder.orderId
            ? updatedOrder
            : order
        );
      }
    });
  }

  toggleMenuAvailability(item: MenuItem): void {
    this.menuService
      .updateAvailability(
        item.menuItemId,
        !item.available
      )
      .subscribe({
        next: (updatedItem) => {
          this.menuItems = this.menuItems.map(menuItem =>
            menuItem.menuItemId === updatedItem.menuItemId
              ? updatedItem
              : menuItem
          );
        }
      });
  }

  openOrders(): void {
    if (this.restaurant) this.router.navigate(['/restaurant', this.restaurant.restaurantId, 'orders']);
  }

  openMenu(): void {
    if (!this.restaurant) {
      return;
    }

    this.router.navigate([
      '/restaurant',
      this.restaurant.restaurantId,
      'menu'
    ]);
  }

  goBack(): void {
    this.router.navigate(['/restaurant']);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  trackOrder(
    _index: number,
    order: Order
  ): string {
    return order.orderId;
  }

  trackMenuItem(
    _index: number,
    item: MenuItem
  ): string {
    return item.menuItemId;
  }
}