package com.quickbite.address.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateAddressRequest {

    @NotBlank(message = "Address label is required")
    @Size(max = 100)
    private String label;

    @NotBlank(message = "Address is required")
    @Size(max = 255)
    private String addressLine;

    @Size(max = 100)
    private String landmark;

    @NotBlank(message = "City is required")
    @Size(max = 100)
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 100)
    private String state;

    @NotBlank(message = "Pincode is required")
    @Size(max = 10)
    private String pincode;

    @Size(max = 20)
    private String phone;

    private Boolean defaultAddress = false;
}