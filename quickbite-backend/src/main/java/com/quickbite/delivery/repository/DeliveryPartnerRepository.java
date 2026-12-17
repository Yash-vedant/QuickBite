package com.quickbite.delivery.repository;

import com.quickbite.delivery.entity.DeliveryPartner;
import com.quickbite.delivery.entity.DeliveryPartnerStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DeliveryPartnerRepository
        extends JpaRepository<DeliveryPartner, UUID> {

    Optional<DeliveryPartner> findByUserId(UUID userId);

    List<DeliveryPartner> findByStatus(
            DeliveryPartnerStatus status
    );
}