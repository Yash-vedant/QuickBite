package com.quickbite.address.repository;

import com.quickbite.address.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AddressRepository
        extends JpaRepository<Address, UUID> {

    List<Address> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<Address> findByIdAndUserId(
            UUID addressId,
            UUID userId
    );
}