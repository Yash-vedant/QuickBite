import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import { AnalyticsService } from '../../../core/services/analytics.service';
import { DashboardAnalytics } from '../../../core/models/dashboard-analytics.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent {

  private readonly analyticsService =
    inject(AnalyticsService);

  analytics: DashboardAnalytics | null = null;

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadOrdersOverview();
  }

  loadOrdersOverview(): void {

    this.loading = true;
    this.errorMessage = '';

    this.analyticsService
      .getDashboardAnalytics()
      .subscribe({
        next: analytics => {
          this.analytics = analytics;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load order overview.';

          this.loading = false;
        }
      });
  }

  get statuses(): {
    name: string;
    count: number;
  }[] {

    if (!this.analytics) {
      return [];
    }

    return Object.entries(
      this.analytics.ordersByStatus || {}
    ).map(([name, count]) => ({
      name,
      count
    }));
  }

  getStatusLabel(status: string): string {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, character =>
        character.toUpperCase()
      );
  }
}