package com.quickbite;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Keep client-side routes refreshable in the packaged localhost demo. */
@Controller
@Profile("demo")
public class DemoRoutes {
    @GetMapping({"/", "/login", "/register", "/restaurants", "/restaurants/**",
            "/customer", "/customer/**", "/admin", "/admin/**", "/restaurant",
            "/restaurant/**", "/delivery", "/delivery/**", "/cart", "/checkout",
            "/payment", "/menu", "/coupons", "/orders", "/orders/**", "/notifications"})
    public String index() {
        return "forward:/index.html";
    }
}
