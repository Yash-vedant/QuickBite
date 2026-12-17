package com.quickbite.address.service;

import com.quickbite.address.dto.AddressResponse;
import com.quickbite.address.dto.CreateAddressRequest;

import java.util.List;
import java.util.UUID;

public interface AddressService {

    AddressResponse createAddress(CreateAddressRequest request);

    List<AddressResponse> getMyAddresses();

    AddressResponse getAddressById(UUID addressId);

    AddressResponse updateAddress(
            UUID addressId,
            CreateAddressRequest request
    );

    void deleteAddress(UUID addressId);

    AddressResponse setDefaultAddress(UUID addressId);
}