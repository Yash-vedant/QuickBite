package com.quickbite;

import com.quickbite.user.entity.*;
import com.quickbite.restaurant.entity.*;
import com.quickbite.delivery.entity.*;
import com.quickbite.menu.entity.*;
import com.quickbite.coupon.entity.*;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile({"demo", "local"})
@RequiredArgsConstructor
public class DemoData implements CommandLineRunner {
    private final EntityManager db;
    private final PasswordEncoder encoder;

    @Override
    @Transactional
    public void run(String... args) {
        // Only initialise an empty local database. Never overwrite an existing account.
        if (db.createQuery("select count(u) from User u", Long.class).getSingleResult() > 0) return;
        user("customer", UserRole.CUSTOMER);
        user("admin", UserRole.ADMIN);
        User owner = user("owner", UserRole.RESTAURANT_OWNER);
        DeliveryPartner rider = new DeliveryPartner();
        rider.setUser(user("rider", UserRole.DELIVERY_PARTNER));
        rider.setFullName("Ravi Kumar");
        rider.setPhone("9000000001");
        rider.setVehicleType(VehicleType.BIKE);
        rider.setVehicleNumber("TS-DEMO-01");
        rider.setStatus(DeliveryPartnerStatus.AVAILABLE);
        db.persist(rider);

        Restaurant spice = kitchen(owner, "Deccan Kitchen", "Biryani and tandoor favourites", 1);
        dish(spice, "Chicken Biryani", 240, false);
        dish(spice, "Paneer Tikka", 180, true);
        dish(spice, "Butter Chicken", 275, false);
        Restaurant cafe = kitchen(owner, "Olive Street", "Pizza, burgers and desserts", 2);
        dish(cafe, "Margherita Pizza", 220, true);
        dish(cafe, "Chicken Burger", 165, false);
        dish(cafe, "Chicken Noodles", 155, false);
        dish(cafe, "Chocolate Dessert", 95, true);
        Restaurant dosa = kitchen(owner, "Tiffin House", "South Indian breakfast", 3);
        dish(dosa, "Masala Dosa", 100, true);
        dish(dosa, "Cold Drink", 40, true);

        Coupon coupon = new Coupon();
        coupon.setCode("BITE50");
        coupon.setDescription("Save ₹50 on orders of ₹200 or more");
        coupon.setMinimumOrderAmount(BigDecimal.valueOf(200));
        coupon.setPercentageDiscount(false);
        coupon.setDiscountValue(BigDecimal.valueOf(50));
        coupon.setMaximumDiscount(BigDecimal.valueOf(50));
        coupon.setUsageLimit(100);
        coupon.setValidFrom(LocalDateTime.now().minusDays(1));
        coupon.setValidUntil(LocalDateTime.now().plusDays(30));
        coupon.setStatus(CouponStatus.ACTIVE);
        db.persist(coupon);
    }

    private User user(String name, UserRole role) {
        User user = new User();
        user.setFirstName(name);
        user.setLastName("Demo");
        user.setEmail(name + "@quickbite.test");
        user.setPassword(encoder.encode("QuickBite@123"));
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        db.persist(user);
        return user;
    }

    private Restaurant kitchen(User owner, String name, String description, int index) {
        Restaurant restaurant = new Restaurant();
        restaurant.setOwner(owner);
        restaurant.setName(name);
        restaurant.setDescription(description);
        restaurant.setAddress(index + " Market Road, Ameerpet");
        restaurant.setCity("Hyderabad");
        restaurant.setState("Telangana");
        restaurant.setPhone("900000001" + index);
        restaurant.setPincode("500016");
        restaurant.setStatus(RestaurantStatus.ACTIVE);
        restaurant.setImageUrl("/assets/images/restaurants/restaurant-0" + index + ".jpg.jpg");
        db.persist(restaurant);
        return restaurant;
    }

    private void dish(Restaurant kitchen, String name, int price, boolean veg) {
        MenuItem item = new MenuItem();
        item.setName(name);
        item.setRestaurant(kitchen);
        item.setPrice(BigDecimal.valueOf(price));
        item.setVegetarian(veg);
        item.setDescription(kitchen.getName() + " • Serves one");
        item.setImageUrl("/assets/images/food/" + name.toLowerCase(java.util.Locale.ROOT).replace(' ', '-') + ".jpg.jpg");
        item.setAvailable(true);
        item.setStatus(MenuItemStatus.AVAILABLE);
        db.persist(item);
    }
}
