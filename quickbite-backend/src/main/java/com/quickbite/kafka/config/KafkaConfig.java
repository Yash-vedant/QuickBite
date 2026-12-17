package com.quickbite.kafka.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.support.serializer.JacksonJsonDeserializer;
import org.springframework.kafka.support.serializer.JacksonJsonSerializer;

import java.util.HashMap;
import java.util.Map;

@org.springframework.context.annotation.Profile("!demo")
@Configuration
public class KafkaConfig {

    public static final String ORDER_CREATED_TOPIC =
            "quickbite.order.created";

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Bean
    public NewTopic orderCreatedTopic() {

        return new NewTopic(
                ORDER_CREATED_TOPIC,
                3,
                (short) 1
        );
    }

    @Bean
    public ProducerFactory<String, Object> producerFactory() {

        Map<String, Object> properties = new HashMap<>();

        properties.put(
                "bootstrap.servers",
                bootstrapServers
        );

        properties.put(
                "key.serializer",
                StringSerializer.class
        );

        properties.put(
                "value.serializer",
                JacksonJsonSerializer.class
        );

        return new DefaultKafkaProducerFactory<>(properties);
    }

    @Bean
    public KafkaTemplate<String, Object> kafkaTemplate() {

        return new KafkaTemplate<>(producerFactory());
    }

    @Bean
    public ConsumerFactory<String, Object> consumerFactory() {

        Map<String, Object> properties = new HashMap<>();

        properties.put(
                "bootstrap.servers",
                bootstrapServers
        );

        properties.put(
                "group.id",
                "quickbite-consumer-group"
        );

        properties.put(
                "key.deserializer",
                StringDeserializer.class
        );

        properties.put(
                "value.deserializer",
                JacksonJsonDeserializer.class
        );

        properties.put(
                "spring.json.trusted.packages",
                "com.quickbite.kafka.event"
        );

        properties.put(
                "spring.json.value.default.type",
                "com.quickbite.kafka.event.OrderCreatedEvent"
        );

        properties.put("auto.offset.reset", "earliest");
        return new DefaultKafkaConsumerFactory<>(properties);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, Object>
    kafkaListenerContainerFactory() {

        ConcurrentKafkaListenerContainerFactory<String, Object>
                factory =
                new ConcurrentKafkaListenerContainerFactory<>();

        factory.setConsumerFactory(consumerFactory());

        return factory;
    }
}