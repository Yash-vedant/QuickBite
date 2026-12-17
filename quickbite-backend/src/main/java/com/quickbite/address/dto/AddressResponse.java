package com.quickbite.address.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class AddressResponse {

    private UUID addressId;
    private String label;
    private String addressLine;
    private String landmark;
    private String city;
    private String state;
    private String pincode;
    private String phone;
    private Boolean defaultAddress;
}