import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  Address
} from '../../../core/models/address.model';

import {
  Cart
} from '../../../core/models/cart.model';

import { AddressService } from '../../../core/services/address.service';
import { CartService } from '../../../core/services/cart.service';
import { CouponService } from '../../../core/services/coupon.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);
  private readonly addressService = inject(AddressService);
  private readonly couponService = inject(CouponService);
  private readonly orderService = inject(OrderService);

  cart: Cart | null = null;
  addresses: Address[] = [];

  selectedAddressId = '';

  manualAddress = '';
  deliveryPhone = '';
  customerNote = '';
  couponCode = '';

  discount = 0;

  loading = true;
  applyingCoupon = false;
  placingOrder = false;

  errorMessage = '';
  couponMessage = '';

  ngOnInit(): void {
    this.loadCheckout();
  }

  loadCheckout(): void {
    this.loading = true;

    this.cartService.getMyCart().subscribe({
      next: cart => {
        this.cart = cart;

        if (!cart.items.length) {
          this.router.navigate(['/cart']);
          return;
        }

        this.addressService.getMyAddresses().subscribe({
          next: addresses => {
            this.addresses = addresses;

            const defaultAddress =
              addresses.find(address => address.defaultAddress);

            if (defaultAddress) {
              this.selectedAddressId =
                defaultAddress.addressId;

              this.deliveryPhone =
                defaultAddress.phone || '';
            }

            this.loading = false;
          },
          error: () => {
            this.loading = false;
          }
        });
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to load your cart.';
        this.loading = false;
      }
    });
  }

  selectAddress(address: Address): void {
    this.selectedAddressId = address.addressId;
    this.deliveryPhone = address.phone || '';
    this.manualAddress = '';
  }

  get selectedAddress(): Address | null {
    return (
      this.addresses.find(
        address =>
          address.addressId === this.selectedAddressId
      ) || null
    );
  }

  get deliveryAddress(): string {
    if (this.selectedAddress) {
      const address = this.selectedAddress;

      return [
        address.addressLine,
        address.landmark,
        address.city,
        address.state,
        address.pincode
      ]
        .filter(Boolean)
        .join(', ');
    }

    return this.manualAddress.trim();
  }

  applyCoupon(): void {
    if (
      !this.couponCode.trim() ||
      !this.cart
    ) {
      return;
    }

    this.applyingCoupon = true;
    this.couponMessage = '';

    this.couponService
      .calculateDiscount(
        this.couponCode.trim(),
        this.cart.totalAmount
      )
      .subscribe({
        next: discount => {
          this.discount = Number(discount || 0);
          this.couponMessage =
            this.discount > 0
              ? `Coupon applied. You saved ₹${this.discount}.`
              : 'Coupon is not applicable.';
          this.applyingCoupon = false;
        },
        error: error => {
          this.discount = 0;
          this.couponMessage =
            error?.error?.message ||
            'Invalid or unavailable coupon.';
          this.applyingCoupon = false;
        }
      });
  }

  placeOrder(): void {
    if (!this.cart || this.placingOrder) {
      return;
    }

    if (!this.deliveryAddress) {
      this.errorMessage =
        'Please select or enter a delivery address.';
      return;
    }

    this.placingOrder = true;
    this.errorMessage = '';

    this.orderService
      .createOrder({
        deliveryAddress: this.deliveryAddress,
        deliveryPhone: this.deliveryPhone.trim() || undefined,
        customerNote: this.customerNote.trim() || undefined,
        couponCode:
          this.discount > 0 ? this.couponCode.trim() : undefined
      })
      .subscribe({
        next: order => {
          this.placingOrder = false;

          this.router.navigate(
            ['/customer/payment'],
            {
              queryParams: {
                orderId: order.orderId
              }
            }
          );
        },
        error: error => {
          this.placingOrder = false;
          this.errorMessage =
            error?.error?.message ||
            'Unable to place your order.';
        }
      });
  }

  continueShopping(): void {
    this.router.navigate(['/restaurants']);
  }
}