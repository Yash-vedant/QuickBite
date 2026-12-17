package com.quickbite.coupon.controller;

import com.quickbite.coupon.dto.CouponResponse;
import com.quickbite.coupon.dto.CreateCouponRequest;
import com.quickbite.coupon.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @PostMapping
    public ResponseEntity<CouponResponse> createCoupon(
            @Valid @RequestBody CreateCouponRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(couponService.createCoupon(request));
    }

    @GetMapping
    public ResponseEntity<List<CouponResponse>> getAllCoupons() {

        return ResponseEntity.ok(
                couponService.getAllCoupons()
        );
    }

    @GetMapping("/{code}")
    public ResponseEntity<CouponResponse> getCoupon(
            @PathVariable String code) {

        return ResponseEntity.ok(
                couponService.getCouponByCode(code)
        );
    }

    @GetMapping("/{code}/discount")
    public ResponseEntity<BigDecimal> calculateDiscount(
            @PathVariable String code,
            @RequestParam BigDecimal orderAmount) {

        return ResponseEntity.ok(
                couponService.calculateDiscount(
                        code,
                        orderAmount
                )
        );
    }

    @PatchMapping("/{couponId}/deactivate")
    public ResponseEntity<Void> deactivateCoupon(
            @PathVariable UUID couponId) {

        couponService.deactivateCoupon(couponId);

        return ResponseEntity.noContent().build();
    }
}