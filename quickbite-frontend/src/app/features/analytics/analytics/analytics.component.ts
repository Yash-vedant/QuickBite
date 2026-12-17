import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import { AnalyticsService } from '../../../core/services/analytics.service';
import { DashboardAnalytics } from '../../../core/models/dashboard-analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.css'
})
export class AnalyticsComponent {

  private readonly analyticsService =
    inject(AnalyticsService);

  analytics: DashboardAnalytics | null = null;

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {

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
            'Unable to load analytics.';

          this.loading = false;
        }
      });
  }

  get orderStatusEntries(): {
    status: string;
    count: number;
  }[] {

    if (!this.analytics) {
      return [];
    }

    return Object.entries(
      this.analytics.ordersByStatus || {}
    ).map(([status, count]) => ({
      status,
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

  get percentageDelivered(): number {

    if (
      !this.analytics ||
      this.analytics.totalOrders === 0
    ) {
      return 0;
    }

    return Math.round(
      this.analytics.deliveredOrders /
      this.analytics.totalOrders *
      100
    );
  }

  get percentageCancelled(): number {

    if (
      !this.analytics ||
      this.analytics.totalOrders === 0
    ) {
      return 0;
    }

    return Math.round(
      this.analytics.cancelledOrders /
      this.analytics.totalOrders *
      100
    );
  }
}