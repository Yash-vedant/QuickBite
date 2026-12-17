package com.quickbite;

import com.quickbite.restaurant.service.RestaurantService;
import com.quickbite.security.JwtService;
import com.quickbite.user.dto.LoginRequest;
import com.quickbite.user.entity.UserRole;
import com.quickbite.user.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("demo")
class QuickbiteBackendApplicationTests {
    @Autowired RestaurantService restaurants;
    @Autowired AuthService auth;
    @Autowired JwtService jwt;

    @Test
    void searchIncludesAvailableDishesAndIgnoresCase() {
        var matches = restaurants.search("  DoSa ");
        assertEquals(1, matches.size());
        assertEquals("Tiffin House", matches.get(0).getName());
        assertTrue(restaurants.search("unlisted dish").isEmpty());
    }

    @Test
    void signedTokenIdentifiesTheOwner() {
        var login = new LoginRequest();
        login.setEmail("owner@quickbite.test");
        login.setPassword("QuickBite@123");
        var response = auth.login(login);
        assertEquals(UserRole.RESTAURANT_OWNER, response.getRole());
        assertEquals(login.getEmail(), jwt.extractUsername(response.getToken()));
        assertFalse(jwt.isTokenValid("invalid-token"));
    }
}
