import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  map,
  switchMap,
  tap
} from 'rxjs';

import { Cart } from '../models/cart.model';

export interface AddToCartRequest {
  menuItemId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/cart';

  private readonly cartItemCountSubject =
    new BehaviorSubject<number>(0);

  readonly cartItemCount$ =
    this.cartItemCountSubject.asObservable();

  getMyCart(): Observable<Cart> {
    return this.http
      .get<Cart>(this.apiUrl)
      .pipe(
        tap(cart => {
          this.updateCartCount(cart);
        })
      );
  }

  addToCart(
    request: AddToCartRequest
  ): Observable<Cart> {
    return this.http
      .post<Cart>(
        `${this.apiUrl}/items`,
        request
      )
      .pipe(
        tap(cart => {
          this.updateCartCount(cart);
        })
      );
  }

  updateCartItem(
    cartItemId: string,
    request: UpdateCartItemRequest
  ): Observable<Cart> {
    return this.http
      .put<Cart>(
        `${this.apiUrl}/items/${cartItemId}`,
        request
      )
      .pipe(
        tap(cart => {
          this.updateCartCount(cart);
        })
      );
  }

  removeCartItem(
    cartItemId: string
  ): Observable<void> {
    return this.http
      .delete<void>(
        `${this.apiUrl}/items/${cartItemId}`
      )
      .pipe(
        switchMap(() =>
          this.getMyCart().pipe(
            map(() => undefined)
          )
        )
      );
  }

  clearCart(): Observable<void> {
    return this.http
      .delete<void>(this.apiUrl)
      .pipe(
        tap(() => {
          this.cartItemCountSubject.next(0);
        })
      );
  }

  refreshCartCount(): void {
    this.getMyCart().subscribe({
      error: () => {
        this.cartItemCountSubject.next(0);
      }
    });
  }

  private updateCartCount(
    cart: Cart | null
  ): void {
    if (!cart?.items?.length) {
      this.cartItemCountSubject.next(0);
      return;
    }

    const count = cart.items.reduce(
      (total, item) =>
        total + Number(item.quantity || 0),
      0
    );

    this.cartItemCountSubject.next(count);
  }
}