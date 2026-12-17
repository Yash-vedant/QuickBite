import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { Notification } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent {

  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  notifications: Notification[] = [];

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.errorMessage = '';

    this.notificationService.getMyNotifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load notifications.';

        this.loading = false;
      }
    });
  }

  markAsRead(notification: Notification): void {
    if (notification.read) {
      this.openReference(notification);
      return;
    }

    this.notificationService.markAsRead(
      notification.notificationId
    ).subscribe({
      next: () => {
        notification.read = true;
        this.openReference(notification);
      },
      error: () => {
        this.openReference(notification);
      }
    });
  }

  markAllAsRead(): void {
    if (!this.hasUnreadNotifications()) {
      return;
    }

    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(notification => ({
          ...notification,
          read: true
        }));
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to mark notifications as read.';
      }
    });
  }

  hasUnreadNotifications(): boolean {
    return this.notifications.some(
      notification => !notification.read
    );
  }

  getUnreadCount(): number {
    return this.notifications.filter(
      notification => !notification.read
    ).length;
  }

  openReference(notification: Notification): void {
    if (!notification.referenceId) {
      return;
    }

    if (notification.type.startsWith('ORDER_')) {
      this.router.navigate([
        '/orders',
        notification.referenceId
      ]);
    }
  }

  getNotificationIcon(type: string): string {
    if (type.startsWith('ORDER_')) {
      return '🛵';
    }

    if (type.startsWith('PAYMENT_')) {
      return '₹';
    }

    if (type === 'COUPON') {
      return '🎟️';
    }

    return '🔔';
  }

  getRelativeTime(createdAt?: string): string {
    if (!createdAt) {
      return '';
    }

    const created = new Date(createdAt).getTime();
    const now = Date.now();

    const difference = Math.max(0, now - created);

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) {
      return 'Just now';
    }

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hr ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 7) {
      return `${days} day${days === 1 ? '' : 's'} ago`;
    }

    return new Date(createdAt).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    );
  }
}