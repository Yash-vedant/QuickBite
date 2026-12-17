import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  Coupon
} from '../../../core/models/coupon.model';

import {
  CouponService
} from '../../../core/services/coupon.service';

@Component({
  selector: 'app-coupons',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './coupons.component.html',
  styleUrl: './coupons.component.css'
})
export class CouponsComponent {

  private readonly couponService =
    inject(CouponService);

  coupons: Coupon[] = [];

  loading = true;
  errorMessage = '';

  searchTerm = '';

  orderAmount: number | null = null;

  calculatingCode = '';

  discountResults: Record<string, number> = {};

  ngOnInit(): void {
    this.loadCoupons();
  }

  loadCoupons(): void {

    this.loading = true;
    this.errorMessage = '';

    this.couponService
      .getAllCoupons()
      .subscribe({
        next: coupons => {

          const now = Date.now();

          this.coupons = coupons.filter(coupon => {

            if (coupon.status !== 'ACTIVE') {
              return false;
            }

            const validFrom =
              new Date(coupon.validFrom).getTime();

            const validUntil =
              new Date(coupon.validUntil).getTime();

            return (
              now >= validFrom &&
              now <= validUntil &&
              coupon.usedCount < coupon.usageLimit
            );
          });

          this.loading = false;
        },

        error: error => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to load coupons.';

          this.loading = false;
        }
      });
  }

  get filteredCoupons(): Coupon[] {

    const search =
      this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.coupons;
    }

    return this.coupons.filter(coupon =>
      coupon.code.toLowerCase().includes(search) ||
      (coupon.description || '')
        .toLowerCase()
        .includes(search)
    );
  }

  getDiscountLabel(coupon: Coupon): string {

    if (coupon.percentageDiscount) {
      return `${coupon.discountValue}% OFF`;
    }

    return `₹${coupon.discountValue} OFF`;
  }

  calculateDiscount(coupon: Coupon): void {

    if (
      this.orderAmount === null ||
      this.orderAmount <= 0
    ) {
      this.errorMessage =
        'Enter a valid order amount first.';

      return;
    }

    if (
      this.orderAmount <
      coupon.minimumOrderAmount
    ) {
      this.errorMessage =
        `Minimum order amount is ₹${coupon.minimumOrderAmount}.`;

      return;
    }

    this.calculatingCode = coupon.code;
    this.errorMessage = '';

    this.couponService
      .calculateDiscount(
        coupon.code,
        this.orderAmount
      )
      .subscribe({
        next: discount => {

          this.discountResults[coupon.code] =
            Number(discount);

          this.calculatingCode = '';
        },

        error: error => {

          this.calculatingCode = '';

          this.errorMessage =
            error?.error?.message ||
            'Unable to calculate discount.';
        }
      });
  }

  copyCode(code: string): void {

    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        this.errorMessage =
          `Coupon ${code} copied to clipboard.`;
      });
  }
}