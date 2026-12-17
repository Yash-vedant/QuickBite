import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CouponService } from '../../../core/services/coupon.service';
import { Coupon } from '../../../core/models/coupon.model';

@Component({
  standalone:true, selector:'app-offers-section', imports:[RouterLink],
  templateUrl:'./offers-section.component.html'
})
export class OffersSectionComponent {
  offers: Coupon[] = [];
  constructor() {
    inject(CouponService).getAllCoupons().subscribe({
      next: data => this.offers = data.filter(c => c.status === 'ACTIVE' &&
        new Date(c.validFrom) <= new Date() && new Date(c.validUntil) >= new Date() &&
        c.usedCount < c.usageLimit).slice(0,2),
      error: () => this.offers = []
    });
  }
}
