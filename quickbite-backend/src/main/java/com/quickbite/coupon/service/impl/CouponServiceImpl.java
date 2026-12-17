package com.quickbite.coupon.service.impl;

import com.quickbite.coupon.dto.CouponResponse;
import com.quickbite.coupon.dto.CreateCouponRequest;
import com.quickbite.coupon.entity.Coupon;
import com.quickbite.coupon.entity.CouponStatus;
import com.quickbite.coupon.repository.CouponRepository;
import com.quickbite.coupon.service.CouponService;
import com.quickbite.user.entity.User;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CouponServiceImpl implements CouponService {

    private final CouponRepository couponRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CouponResponse createCoupon(
            CreateCouponRequest request) {

        requireAdmin();

        if (couponRepository.existsByCodeIgnoreCase(
                request.getCode())) {

            throw new RuntimeException(
                    "Coupon code already exists"
            );
        }

        if (!request.getValidUntil()
                .isAfter(request.getValidFrom())) {

            throw new RuntimeException(
                    "Valid until must be after valid from"
            );
        }

        if (request.getPercentageDiscount()
                && request.getDiscountValue()
                .compareTo(BigDecimal.valueOf(100)) > 0) {

            throw new RuntimeException(
                    "Percentage discount cannot exceed 100"
            );
        }

        Coupon coupon = new Coupon();

        coupon.setCode(
                request.getCode()
                        .trim()
                        .toUpperCase()
        );

        coupon.setDescription(
                request.getDescription()
        );

        coupon.setMinimumOrderAmount(
                request.getMinimumOrderAmount()
        );

        coupon.setDiscountValue(
                request.getDiscountValue()
        );

        coupon.setPercentageDiscount(
                request.getPercentageDiscount()
        );

        coupon.setMaximumDiscount(
                request.getMaximumDiscount()
        );

        coupon.setUsageLimit(
                request.getUsageLimit()
        );

        coupon.setUsedCount(0);

        coupon.setValidFrom(
                request.getValidFrom()
        );

        coupon.setValidUntil(
                request.getValidUntil()
        );

        coupon.setStatus(
                CouponStatus.ACTIVE
        );

        return mapToResponse(
                couponRepository.save(coupon)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons() {

        return couponRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CouponResponse getCouponByCode(
            String code) {

        Coupon coupon = getCoupon(code);

        return mapToResponse(coupon);
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal calculateDiscount(
            String code,
            BigDecimal orderAmount) {

        Coupon coupon = getCoupon(code);

        validateCoupon(
                coupon,
                orderAmount
        );

        return calculateDiscountAmount(
                coupon,
                orderAmount
        );
    }

    @Override
    @Transactional
    public void recordCouponUsage(
            String code,
            BigDecimal orderAmount) {

        Coupon coupon = getCoupon(code);

        validateCoupon(
                coupon,
                orderAmount
        );

        coupon.setUsedCount(
                coupon.getUsedCount() + 1
        );

        couponRepository.save(coupon);
    }

    @Override
    @Transactional
    public void deactivateCoupon(
            UUID couponId) {

        requireAdmin();

        Coupon coupon =
                couponRepository.findById(couponId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Coupon not found"
                                ));

        coupon.setStatus(
                CouponStatus.INACTIVE
        );

        couponRepository.save(coupon);
    }

    private Coupon getCoupon(
            String code) {

        return couponRepository
                .findByCodeIgnoreCase(
                        code.trim()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Coupon not found"
                        ));
    }

    private void validateCoupon(
            Coupon coupon,
            BigDecimal orderAmount) {

        LocalDateTime now =
                LocalDateTime.now();

        if (coupon.getStatus()
                != CouponStatus.ACTIVE) {

            throw new RuntimeException(
                    "Coupon is not active"
            );
        }

        if (now.isBefore(
                coupon.getValidFrom())) {

            throw new RuntimeException(
                    "Coupon is not active yet"
            );
        }

        if (now.isAfter(
                coupon.getValidUntil())) {

            throw new RuntimeException(
                    "Coupon has expired"
            );
        }

        if (coupon.getUsageLimit() != null &&
                coupon.getUsedCount()
                        >= coupon.getUsageLimit()) {

            throw new RuntimeException(
                    "Coupon usage limit reached"
            );
        }

        if (orderAmount.compareTo(
                coupon.getMinimumOrderAmount()
        ) < 0) {

            throw new RuntimeException(
                    "Minimum order amount is "
                            + coupon.getMinimumOrderAmount()
            );
        }
    }

    private BigDecimal calculateDiscountAmount(
            Coupon coupon,
            BigDecimal orderAmount) {

        BigDecimal discount;

        if (coupon.getPercentageDiscount()) {

            discount = orderAmount
                    .multiply(
                            coupon.getDiscountValue()
                    )
                    .divide(
                            BigDecimal.valueOf(100)
                    );

            if (coupon.getMaximumDiscount() != null &&
                    discount.compareTo(
                            coupon.getMaximumDiscount()
                    ) > 0) {

                discount =
                        coupon.getMaximumDiscount();
            }

        } else {

            discount =
                    coupon.getDiscountValue();
        }

        if (discount.compareTo(
                orderAmount
        ) > 0) {

            discount = orderAmount;
        }

        return discount;
    }

    private void requireAdmin() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        User user =
                userRepository
                        .findByEmail(
                                authentication.getName()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                ));

        if (user.getRole() != UserRole.ADMIN) {

            throw new RuntimeException(
                    "Only administrators can manage coupons"
            );
        }
    }

    private CouponResponse mapToResponse(
            Coupon coupon) {

        return new CouponResponse(
                coupon.getId(),
                coupon.getCode(),
                coupon.getDescription(),
                coupon.getMinimumOrderAmount(),
                coupon.getDiscountValue(),
                coupon.getPercentageDiscount(),
                coupon.getMaximumDiscount(),
                coupon.getUsageLimit(),
                coupon.getUsedCount(),
                coupon.getValidFrom(),
                coupon.getValidUntil(),
                coupon.getStatus()
        );
    }
}