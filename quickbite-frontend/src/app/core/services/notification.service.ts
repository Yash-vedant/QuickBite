import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { Notification } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/notifications';

  private readonly unreadCountSubject =
    new BehaviorSubject<number>(0);

  readonly unreadCount$ =
    this.unreadCountSubject.asObservable();

  getMyNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      this.apiUrl
    );
  }

  getUnreadNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      `${this.apiUrl}/unread`
    );
  }

  getUnreadCount(): Observable<number> {
    return this.http
      .get<number>(`${this.apiUrl}/unread/count`)
      .pipe(
        tap(count => {
          this.unreadCountSubject.next(
            Number(count) || 0
          );
        })
      );
  }

  refreshUnreadCount(): void {
    this.getUnreadCount().subscribe({
      error: () => {
        this.unreadCountSubject.next(0);
      }
    });
  }

  markAsRead(
    notificationId: string
  ): Observable<void> {
    return this.http
      .patch<void>(
        `${this.apiUrl}/${notificationId}/read`,
        {}
      )
      .pipe(
        tap(() => {
          this.refreshUnreadCount();
        })
      );
  }

  markAllAsRead(): Observable<void> {
    return this.http
      .patch<void>(
        `${this.apiUrl}/read-all`,
        {}
      )
      .pipe(
        tap(() => {
          this.unreadCountSubject.next(0);
        })
      );
  }
}