import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CouponService } from '../../../core/services/coupon.service';
import { Coupon } from '../../../core/models/coupon.model';

@Component({standalone:true, imports:[FormsModule], templateUrl:'./coupons.component.html'})
export class CouponsComponent {
  private service = inject(CouponService);
  coupons: Coupon[] = [];
  message = '';
  code = '';
  minimum = 200;
  discount = 50;
  constructor() { this.load(); }
  load() {
    this.service.getAllCoupons().subscribe({
      next: coupons => this.coupons = coupons,
      error: () => this.message = 'Unable to load coupons.'
    });
  }
  create() {
    const now = Date.now();
    this.service.createCoupon({
      code: this.code.trim().toUpperCase(), minimumOrderAmount: this.minimum,
      description: 'Save ₹' + this.discount + ' on orders from ₹' + this.minimum,
      percentageDiscount: false, discountValue: this.discount, usageLimit:100,
      validFrom: new Date(now - 60000).toISOString().slice(0,19),
      validUntil: new Date(now + 30*86400000).toISOString().slice(0,19)
    }).subscribe({
      next: () => { this.message = 'Coupon created.'; this.code = ''; this.load(); },
      error: e => this.message = e.error?.message || 'Could not create coupon.'
    });
  }
  deactivate(id:string) {
    this.service.deactivateCoupon(id).subscribe({
      next: () => { this.message = 'Coupon deactivated.'; this.load(); },
      error: () => this.message = 'Could not deactivate coupon.'
    });
  }
}
