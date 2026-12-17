package com.quickbite.coupon.dto;

import com.quickbite.coupon.entity.CouponStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class CouponResponse {

    private UUID couponId;
    private String code;
    private String description;
    private BigDecimal minimumOrderAmount;
    private BigDecimal discountValue;
    private Boolean percentageDiscount;
    private BigDecimal maximumDiscount;
    private Integer usageLimit;
    private Integer usedCount;
    private LocalDateTime validFrom;
    private LocalDateTime validUntil;
    private CouponStatus status;
}