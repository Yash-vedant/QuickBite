package com.quickbite.cart.service.impl;

import com.quickbite.cart.dto.AddToCartRequest;
import com.quickbite.cart.dto.CartItemResponse;
import com.quickbite.cart.dto.CartResponse;
import com.quickbite.cart.dto.UpdateCartItemRequest;
import com.quickbite.cart.entity.Cart;
import com.quickbite.cart.entity.CartItem;
import com.quickbite.cart.repository.CartItemRepository;
import com.quickbite.cart.repository.CartRepository;
import com.quickbite.cart.service.CartService;
import com.quickbite.menu.entity.MenuItem;
import com.quickbite.menu.repository.MenuItemRepository;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CartResponse getMyCart() {

        User user = getLoggedInUser();

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> createCart(user));

        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse addToCart(AddToCartRequest request) {

        User user = getLoggedInUser();

        MenuItem menuItem = menuItemRepository
                .findById(request.getMenuItemId())
                .orElseThrow(() ->
                        new RuntimeException("Menu item not found"));

        if (!menuItem.getAvailable()) {
            throw new RuntimeException(
                    "This item is currently unavailable"
            );
        }

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> createCart(user));

        if (!cart.getItems().isEmpty()) {

            UUID existingRestaurantId = cart.getItems()
                    .get(0)
                    .getMenuItem()
                    .getRestaurant()
                    .getId();

            if (!existingRestaurantId.equals(
                    menuItem.getRestaurant().getId())) {

                throw new RuntimeException(
                        "You can only add items from one restaurant at a time"
                );
            }
        }

        CartItem cartItem = cartItemRepository
                .findByCartIdAndMenuItemId(
                        cart.getId(),
                        menuItem.getId()
                )
                .orElse(null);

        if (cartItem == null) {

            cartItem = new CartItem();

            cartItem.setCart(cart);
            cartItem.setMenuItem(menuItem);
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(menuItem.getPrice());

            cart.getItems().add(cartItem);

        } else {

            cartItem.setQuantity(
                    cartItem.getQuantity() + request.getQuantity()
            );
        }

        recalculateTotal(cart);

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse updateCartItem(
            UUID cartItemId,
            UpdateCartItemRequest request) {

        User user = getLoggedInUser();

        CartItem cartItem = cartItemRepository
                .findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        if (!cartItem.getCart()
                .getUser()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to modify this cart"
            );
        }

        cartItem.setQuantity(request.getQuantity());

        recalculateTotal(cartItem.getCart());

        cartRepository.save(cartItem.getCart());

        return mapToResponse(cartItem.getCart());
    }

    @Override
    @Transactional
    public void removeCartItem(UUID cartItemId) {

        User user = getLoggedInUser();

        CartItem cartItem = cartItemRepository
                .findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        if (!cartItem.getCart()
                .getUser()
                .getId()
                .equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to modify this cart"
            );
        }

        Cart cart = cartItem.getCart();

        cart.getItems().remove(cartItem);

        cartItemRepository.delete(cartItem);

        recalculateTotal(cart);

        cartRepository.save(cart);
    }

    @Override
    @Transactional
    public void clearCart() {

        User user = getLoggedInUser();

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new RuntimeException("Cart not found"));

        cart.getItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);

        cartRepository.save(cart);
    }

    private Cart createCart(User user) {

        Cart cart = new Cart();

        cart.setUser(user);
        cart.setTotalAmount(BigDecimal.ZERO);
        cart.setItems(new ArrayList<>());

        return cartRepository.save(cart);
    }

    private void recalculateTotal(Cart cart) {

        BigDecimal total = cart.getItems()
                .stream()
                .map(item ->
                        item.getPrice()
                                .multiply(
                                        BigDecimal.valueOf(
                                                item.getQuantity()
                                        )
                                )
                )
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        cart.setTotalAmount(total);
    }

    private CartResponse mapToResponse(Cart cart) {

        List<CartItemResponse> items = cart.getItems()
                .stream()
                .map(item -> {

                    BigDecimal subtotal =
                            item.getPrice()
                                    .multiply(
                                            BigDecimal.valueOf(
                                                    item.getQuantity()
                                            )
                                    );

                    return new CartItemResponse(
                            item.getId(),
                            item.getMenuItem().getId(),
                            item.getMenuItem().getName(),
                            item.getPrice(),
                            item.getQuantity(),
                            subtotal
                    );
                })
                .toList();

        return new CartResponse(
                cart.getId(),
                cart.getUser().getId(),
                cart.getTotalAmount(),
                items
        );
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
}