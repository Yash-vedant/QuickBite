import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Coupon } from '../models/coupon.model';

@Injectable({
  providedIn: 'root'
})
export class CouponService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/coupons';

  createCoupon(coupon: Partial<Coupon>): Observable<Coupon> {
    return this.http.post<Coupon>(
      this.apiUrl,
      coupon
    );
  }

  getAllCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(
      this.apiUrl
    );
  }

  getCoupon(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(
      `${this.apiUrl}/${encodeURIComponent(code)}`
    );
  }

  calculateDiscount(
    code: string,
    orderAmount: number
  ): Observable<number> {

    const params = new HttpParams()
      .set('orderAmount', orderAmount.toString());

    return this.http.get<number>(
      `${this.apiUrl}/${encodeURIComponent(code)}/discount`,
      { params }
    );
  }

  deactivateCoupon(couponId: string): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${couponId}/deactivate`,
      {}
    );
  }
}