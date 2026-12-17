package com.quickbite.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;


@Component
@RequiredArgsConstructor
public class RateLimitingFilter extends OncePerRequestFilter {

    @org.springframework.beans.factory.annotation.Value("${quickbite.rate-limit:true}")
    private boolean enabled;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !enabled || !request.getRequestURI().startsWith("/api/");
    }

    @org.springframework.beans.factory.annotation.Value("${quickbite.requests-per-minute:100}")
    private int maxRequests;

    private static final org.springframework.data.redis.core.script.DefaultRedisScript<Long> COUNTER =
            new org.springframework.data.redis.core.script.DefaultRedisScript<>("""
                    local count = redis.call('INCR', KEYS[1])
                    if count == 1 then redis.call('EXPIRE', KEYS[1], 60) end
                    return count
                    """, Long.class);

    private final StringRedisTemplate stringRedisTemplate;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        boolean auth = request.getRequestURI().startsWith("/api/auth/");
        int limit = auth ? 25 : maxRequests;
        String key = "quickbite:limit:" + (auth ? "auth:" : "api:") + request.getRemoteAddr();
        Long requestCount = stringRedisTemplate.execute(COUNTER, java.util.List.of(key));
        if (requestCount == null) throw new IllegalStateException("Missing counter response");
        if (requestCount > limit) {
            response.setHeader("Retry-After", "60");
            response.setStatus(429);
            response.setContentType("application/json");

            response.getWriter().write("""
                    {
                        "status": 429,
                        "error": "Too Many Requests",
                        "message": "Rate limit exceeded. Please try again later."
                    }
                    """);

            return;
        }

        response.setHeader(
                "X-RateLimit-Limit",
                String.valueOf(limit)
        );

        response.setHeader(
                "X-RateLimit-Remaining",
                String.valueOf(
                        Math.max(
                                0,
                                limit - requestCount
                        )
                )
        );

        filterChain.doFilter(request, response);
    }
}
