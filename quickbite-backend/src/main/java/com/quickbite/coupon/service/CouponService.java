package com.quickbite.coupon.service;

import com.quickbite.coupon.dto.CouponResponse;
import com.quickbite.coupon.dto.CreateCouponRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface CouponService {

    CouponResponse createCoupon(
            CreateCouponRequest request
    );

    List<CouponResponse> getAllCoupons();

    CouponResponse getCouponByCode(
            String code
    );

    BigDecimal calculateDiscount(
            String code,
            BigDecimal orderAmount
    );

    void recordCouponUsage(
            String code,
            BigDecimal orderAmount
    );

    void deactivateCoupon(
            UUID couponId
    );
}