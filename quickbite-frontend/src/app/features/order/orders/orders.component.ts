import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  Order,
  OrderStatus
} from '../../../core/models/order.model';

import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {

  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);

  orders: Order[] = [];

  loading = true;
  error = false;

  selectedStatus: 'ALL' | OrderStatus = 'ALL';

  readonly filters: Array<{
    label: string;
    value: 'ALL' | OrderStatus;
  }> = [
    {
      label: 'All',
      value: 'ALL'
    },
    {
      label: 'Active',
      value: 'PLACED'
    },
    {
      label: 'Preparing',
      value: 'PREPARING'
    },
    {
      label: 'Delivered',
      value: 'DELIVERED'
    },
    {
      label: 'Cancelled',
      value: 'CANCELLED'
    }
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = false;

    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: () => {
        this.orders = [];
        this.loading = false;
        this.error = true;
      }
    });
  }

  get filteredOrders(): Order[] {
    if (this.selectedStatus === 'ALL') {
      return this.orders;
    }

    if (this.selectedStatus === 'PLACED') {
      return this.orders.filter(order =>
        [
          'PLACED',
          'CONFIRMED',
          'PREPARING',
          'READY_FOR_PICKUP',
          'OUT_FOR_DELIVERY'
        ].includes(order.status)
      );
    }

    return this.orders.filter(order =>
      order.status === this.selectedStatus
    );
  }

  selectFilter(
    value: 'ALL' | OrderStatus
  ): void {
    this.selectedStatus = value;
  }

  openOrder(orderId: string): void {
    this.router.navigate([
      '/orders',
      orderId
    ]);
  }

  startOrdering(): void {
    this.router.navigate(['/restaurants']);
  }

  getStatusIcon(status: OrderStatus): string {
    switch (status) {
      case 'PLACED':
        return 'receipt_long';

      case 'CONFIRMED':
        return 'verified';

      case 'PREPARING':
        return 'restaurant';

      case 'READY_FOR_PICKUP':
        return 'inventory';

      case 'OUT_FOR_DELIVERY':
        return 'delivery_dining';

      case 'DELIVERED':
        return 'check_circle';

      case 'CANCELLED':
        return 'cancel';

      default:
        return 'receipt_long';
    }
  }

  getStatusClass(status: OrderStatus): string {
    switch (status) {
      case 'DELIVERED':
        return 'bg-quickbite-50 text-quickbite-700';

      case 'CANCELLED':
        return 'bg-red-50 text-red-600';

      case 'OUT_FOR_DELIVERY':
        return 'bg-accent-50 text-accent-700';

      default:
        return 'bg-blue-50 text-blue-700';
    }
  }

  formatDate(value?: string): string {
    if (!value) {
      return '';
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(value));
  }

  trackByOrder(
    _index: number,
    order: Order
  ): string {
    return order.orderId;
  }
}