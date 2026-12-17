package com.quickbite.security;

import com.quickbite.common.security.RateLimitingFilter;
import static org.springframework.http.HttpMethod.*;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RateLimitingFilter rateLimitingFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(GET, "/actuator/health").permitAll()
                        .requestMatchers(GET, "/", "/index.html", "/*.js", "/*.css", "/assets/**", "/media/**",
                                "/favicon.ico", "/login", "/register", "/restaurants/**", "/customer/**",
                                "/admin/**", "/restaurant/**", "/delivery/**", "/cart", "/checkout",
                                "/payment", "/menu", "/coupons", "/orders/**", "/notifications").permitAll()
                        .requestMatchers("/api/auth/**")
                        .permitAll()

                        .requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/v3/api-docs",
                                "/v3/api-docs/**"
                        )
                        .permitAll()

                        .requestMatchers("/api/admin/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/users/customer")
                        .hasRole("CUSTOMER")

                        .requestMatchers("/api/users/admin")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/restaurants/mine").hasRole("RESTAURANT_OWNER")
                        .requestMatchers(GET, "/api/restaurants", "/api/restaurants/*",
                                "/api/restaurants/*/menu", "/api/restaurants/*/menu/available",
                                "/api/reviews/restaurant/**", "/api/coupons", "/api/coupons/*").permitAll()
                        .requestMatchers("/api/delivery/available").hasAnyRole("ADMIN","RESTAURANT_OWNER")
                        .requestMatchers("/api/delivery/**", "/api/orders/delivery/my").hasRole("DELIVERY_PARTNER")
                        .requestMatchers("/api/restaurants/**", "/api/menu/**", "/api/orders/restaurant/**",
                                "/api/orders/*/status", "/api/orders/*/assign-delivery/**").hasRole("RESTAURANT_OWNER")
                        .requestMatchers(POST, "/api/coupons", "/api/payments/*/refund").hasRole("ADMIN")
                        .requestMatchers(PATCH, "/api/coupons/**", "/api/support/tickets/*/status").hasRole("ADMIN")
                        .requestMatchers(GET, "/api/support/tickets", "/api/support/tickets/status/**").hasRole("ADMIN")
                        .requestMatchers(POST, "/api/orders").hasRole("CUSTOMER")
                        .requestMatchers("/api/cart/**", "/api/addresses/**", "/api/favorites/**").hasRole("CUSTOMER")

                        .anyRequest()
                        .authenticated()
                )
                .addFilterBefore(
                        rateLimitingFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}