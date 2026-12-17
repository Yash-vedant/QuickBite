import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import {
  Cart,
  CartItem
} from '../../../core/models/cart.model';

import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {

  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  cart: Cart | null = null;

  loading = true;
  error = false;

  updatingItemId: string | null = null;
  clearingCart = false;

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.error = false;

    this.cartService.getMyCart().subscribe({
      next: (cart) => {
        this.cart = cart;
        this.loading = false;
      },
      error: () => {
        this.cart = null;
        this.loading = false;
        this.error = true;
      }
    });
  }

  increaseQuantity(item: CartItem): void {
    this.updateQuantity(item, item.quantity + 1);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity <= 1) {
      this.removeItem(item);
      return;
    }

    this.updateQuantity(item, item.quantity - 1);
  }

  private updateQuantity(
    item: CartItem,
    quantity: number
  ): void {

    this.updatingItemId = item.cartItemId;

    this.cartService
      .updateCartItem(item.cartItemId, { quantity })
      .subscribe({
        next: (cart) => {
          this.cart = cart;
          this.updatingItemId = null;
        },
        error: (error) => {
          this.updatingItemId = null;

          this.snackBar.open(
            error?.error?.message ||
            'Unable to update cart item',
            'Close',
            {
              duration: 3000
            }
          );
        }
      });
  }

  removeItem(item: CartItem): void {
    this.updatingItemId = item.cartItemId;

    this.cartService
      .removeCartItem(item.cartItemId)
      .subscribe({
        next: () => {
          this.updatingItemId = null;
          this.loadCart();
        },
        error: (error) => {
          this.updatingItemId = null;

          this.snackBar.open(
            error?.error?.message ||
            'Unable to remove item',
            'Close',
            {
              duration: 3000
            }
          );
        }
      });
  }

  clearCart(): void {
    if (!this.cart?.items.length || this.clearingCart) {
      return;
    }

    this.clearingCart = true;

    this.cartService.clearCart().subscribe({
      next: () => {
        this.clearingCart = false;
        this.loadCart();
      },
      error: (error) => {
        this.clearingCart = false;

        this.snackBar.open(
          error?.error?.message ||
          'Unable to clear cart',
          'Close',
          {
            duration: 3000
          }
        );
      }
    });
  }

  proceedToCheckout(): void {
    if (!this.cart?.items.length) {
      return;
    }

    this.router.navigate(['/checkout']);
  }

  continueShopping(): void {
    this.router.navigate(['/restaurants']);
  }

  trackByCartItem(
    _index: number,
    item: CartItem
  ): string {
    return item.cartItemId;
  }
}