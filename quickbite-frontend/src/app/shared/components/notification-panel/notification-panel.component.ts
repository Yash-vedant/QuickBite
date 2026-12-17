import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  Notification
} from '../../../core/models/notification.model';

import {
  NotificationService
} from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule
  ],
  templateUrl: './notification-panel.component.html',
  styleUrl: './notification-panel.component.css'
})
export class NotificationPanelComponent implements OnInit {

  private readonly notificationService =
    inject(NotificationService);

  @Output()
  closed = new EventEmitter<void>();

  notifications: Notification[] = [];

  loading = true;

  error = false;

  markingAllAsRead = false;

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.error = false;

    this.notificationService
      .getMyNotifications()
      .subscribe({
        next: notifications => {
          this.notifications = notifications ?? [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = true;
        }
      });
  }

  markAsRead(notification: Notification): void {
    if (notification.read) {
      return;
    }

    this.notificationService
      .markAsRead(notification.notificationId)
      .subscribe({
        next: () => {
          notification.read = true;
        }
      });
  }

  markAllAsRead(): void {
    if (
      this.markingAllAsRead ||
      !this.notifications.some(notification => !notification.read)
    ) {
      return;
    }

    this.markingAllAsRead = true;

    this.notificationService
      .markAllAsRead()
      .subscribe({
        next: () => {
          this.notifications =
            this.notifications.map(notification => ({
              ...notification,
              read: true
            }));

          this.markingAllAsRead = false;
        },
        error: () => {
          this.markingAllAsRead = false;
        }
      });
  }

  get unreadCount(): number {
    return this.notifications
      .filter(notification => !notification.read)
      .length;
  }

  getNotificationIcon(
    type: Notification['type']
  ): string {

    switch (type) {
      case 'ORDER_PLACED':
        return 'receipt_long';

      case 'ORDER_CONFIRMED':
        return 'check_circle';

      case 'ORDER_PREPARING':
        return 'restaurant';

      case 'ORDER_READY':
        return 'takeout_dining';

      case 'ORDER_OUT_FOR_DELIVERY':
        return 'two_wheeler';

      case 'ORDER_DELIVERED':
        return 'task_alt';

      case 'ORDER_CANCELLED':
        return 'cancel';

      case 'PAYMENT_SUCCESS':
        return 'payments';

      case 'PAYMENT_FAILED':
        return 'error';

      case 'COUPON':
        return 'local_offer';

      default:
        return 'notifications';
    }
  }

  formatDate(date?: string): string {
    if (!date) {
      return '';
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(date));
  }

  close(): void {
    this.closed.emit();
  }
}