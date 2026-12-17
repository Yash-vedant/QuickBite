package com.quickbite.common.config;

import com.quickbite.menu.dto.MenuItemResponse;
import com.quickbite.restaurant.dto.RestaurantResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.JacksonJsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import tools.jackson.databind.JavaType;
import tools.jackson.databind.ObjectMapper;

@Configuration
@EnableCaching
@Profile("!demo")
public class RedisConfig {
    @Bean
    RedisCacheManager cacheManager(RedisConnectionFactory connection, ObjectMapper mapper) {
        var types = mapper.getTypeFactory();
        var menu = config(mapper, types.constructCollectionType(List.class, MenuItemResponse.class));
        return RedisCacheManager.builder(connection)
                .withInitialCacheConfigurations(Map.of(
                        "restaurant", config(mapper, types.constructType(RestaurantResponse.class)),
                        "restaurants", config(mapper, types.constructCollectionType(List.class, RestaurantResponse.class)),
                        "restaurantMenu", menu, "availableMenu", menu))
                .transactionAware()
                .build();
    }

    private RedisCacheConfiguration config(ObjectMapper mapper, JavaType type) {
        var serializer = new JacksonJsonRedisSerializer<>(mapper, type);
        return RedisCacheConfiguration.defaultCacheConfig()
                .prefixCacheNameWith("quickbite:v1:")
                .entryTtl(Duration.ofMinutes(10))
                .disableCachingNullValues()
                .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(serializer));
    }
}
