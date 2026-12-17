package com.quickbite.address.service.impl;

import com.quickbite.address.dto.AddressResponse;
import com.quickbite.address.dto.CreateAddressRequest;
import com.quickbite.address.entity.Address;
import com.quickbite.address.repository.AddressRepository;
import com.quickbite.address.service.AddressService;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AddressResponse createAddress(
            CreateAddressRequest request) {

        User user = getLoggedInUser();

        if (Boolean.TRUE.equals(request.getDefaultAddress())) {
            removeDefaultAddress(user.getId());
        }

        Address address = new Address();

        address.setUser(user);
        address.setLabel(request.getLabel());
        address.setAddressLine(request.getAddressLine());
        address.setLandmark(request.getLandmark());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setPhone(request.getPhone());
        address.setDefaultAddress(
                Boolean.TRUE.equals(request.getDefaultAddress())
        );

        return mapToResponse(
                addressRepository.save(address)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponse> getMyAddresses() {

        User user = getLoggedInUser();

        return addressRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AddressResponse getAddressById(
            UUID addressId) {

        Address address = getAddress(addressId);

        validateOwnership(address);

        return mapToResponse(address);
    }

    @Override
    @Transactional
    public AddressResponse updateAddress(
            UUID addressId,
            CreateAddressRequest request) {

        Address address = getAddress(addressId);

        validateOwnership(address);

        if (Boolean.TRUE.equals(request.getDefaultAddress())) {
            removeDefaultAddress(address.getUser().getId());
        }

        address.setLabel(request.getLabel());
        address.setAddressLine(request.getAddressLine());
        address.setLandmark(request.getLandmark());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setPhone(request.getPhone());
        address.setDefaultAddress(
                Boolean.TRUE.equals(request.getDefaultAddress())
        );

        return mapToResponse(
                addressRepository.save(address)
        );
    }

    @Override
    @Transactional
    public void deleteAddress(UUID addressId) {

        Address address = getAddress(addressId);

        validateOwnership(address);

        addressRepository.delete(address);
    }

    @Override
    @Transactional
    public AddressResponse setDefaultAddress(
            UUID addressId) {

        Address address = getAddress(addressId);

        validateOwnership(address);

        removeDefaultAddress(address.getUser().getId());

        address.setDefaultAddress(true);

        return mapToResponse(
                addressRepository.save(address)
        );
    }

    private void removeDefaultAddress(UUID userId) {

        List<Address> addresses =
                addressRepository
                        .findByUserIdOrderByCreatedAtDesc(userId);

        addresses.forEach(address ->
                address.setDefaultAddress(false)
        );

        addressRepository.saveAll(addresses);
    }

    private Address getAddress(UUID addressId) {

        return addressRepository
                .findById(addressId)
                .orElseThrow(() ->
                        new RuntimeException("Address not found"));
    }

    private void validateOwnership(Address address) {

        User user = getLoggedInUser();

        if (!address.getUser()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to manage this address"
            );
        }
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    private AddressResponse mapToResponse(
            Address address) {

        return new AddressResponse(
                address.getId(),
                address.getLabel(),
                address.getAddressLine(),
                address.getLandmark(),
                address.getCity(),
                address.getState(),
                address.getPincode(),
                address.getPhone(),
                address.getDefaultAddress()
        );
    }
}