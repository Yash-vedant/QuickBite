package com.quickbite.cart.service;

import com.quickbite.cart.dto.AddToCartRequest;
import com.quickbite.cart.dto.CartResponse;
import com.quickbite.cart.dto.UpdateCartItemRequest;

import java.util.UUID;

public interface CartService {

    CartResponse getMyCart();

    CartResponse addToCart(AddToCartRequest request);

    CartResponse updateCartItem(
            UUID cartItemId,
            UpdateCartItemRequest request
    );

    void removeCartItem(UUID cartItemId);

    void clearCart();
}