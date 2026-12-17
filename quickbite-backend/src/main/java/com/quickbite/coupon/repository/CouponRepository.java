package com.quickbite.coupon.repository;

import com.quickbite.coupon.entity.Coupon;
import com.quickbite.coupon.entity.CouponStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CouponRepository extends JpaRepository<Coupon, UUID> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    long countByStatus(CouponStatus status);
}