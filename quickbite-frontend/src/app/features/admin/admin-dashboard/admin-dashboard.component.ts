import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AnalyticsService } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardAnalytics } from '../../../core/models/dashboard-analytics.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {

  private readonly analyticsService =
    inject(AnalyticsService);

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  analytics: DashboardAnalytics | null = null;

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.loading = true;
    this.errorMessage = '';

    this.analyticsService
      .getDashboardAnalytics()
      .subscribe({
        next: data => {
          this.analytics = data;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load dashboard analytics.';

          this.loading = false;
        }
      });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  get orderStatusEntries(): {
    status: string;
    count: number;
  }[] {

    if (!this.analytics?.ordersByStatus) {
      return [];
    }

    return Object.entries(
      this.analytics.ordersByStatus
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

  getStatusClasses(status: string): string {

    switch (status) {

      case 'PLACED':
        return 'bg-blue-50 text-blue-700';

      case 'CONFIRMED':
        return 'bg-indigo-50 text-indigo-700';

      case 'PREPARING':
        return 'bg-amber-50 text-amber-700';

      case 'READY_FOR_PICKUP':
        return 'bg-orange-50 text-orange-700';

      case 'OUT_FOR_DELIVERY':
        return 'bg-purple-50 text-purple-700';

      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700';

      case 'CANCELLED':
        return 'bg-red-50 text-red-700';

      default:
        return 'bg-gray-100 text-gray-600';
    }
  }
}