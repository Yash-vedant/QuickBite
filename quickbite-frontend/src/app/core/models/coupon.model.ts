export type CouponStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'EXPIRED';

export interface Coupon {
  couponId: string;
  code: string;
  description?: string;
  minimumOrderAmount: number;
  discountValue: number;
  percentageDiscount: boolean;
  maximumDiscount?: number;
  usageLimit: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  status: CouponStatus;
}