package com.quickbite.menu.dto;

import com.quickbite.menu.entity.MenuItemStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@AllArgsConstructor
@lombok.NoArgsConstructor
public class MenuItemResponse {

    private UUID menuItemId;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private Boolean vegetarian;
    private Boolean available;
    private MenuItemStatus status;
    private UUID restaurantId;
}