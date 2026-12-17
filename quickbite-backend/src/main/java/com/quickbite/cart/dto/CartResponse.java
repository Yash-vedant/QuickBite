package com.quickbite.cart.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class CartResponse {

    private UUID cartId;
    private UUID userId;
    private BigDecimal totalAmount;
    private List<CartItemResponse> items;
}