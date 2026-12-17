package com.quickbite.kafka.producer;

import com.quickbite.kafka.config.KafkaConfig;
import com.quickbite.kafka.event.OrderCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@org.springframework.context.annotation.Profile("!demo")
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @org.springframework.transaction.event.TransactionalEventListener
    public void publishOrderCreated(OrderCreatedEvent event) {

        kafkaTemplate.send(
                KafkaConfig.ORDER_CREATED_TOPIC,
                event.getOrderId().toString(),
                event
        ).whenComplete((result, exception) -> {

            if (exception != null) {

                log.error(
                        "Failed to publish order created event. Order ID: {}",
                        event.getOrderId(),
                        exception
                );

                return;
            }

            log.info(
                    "Order created event published successfully. Order ID: {}, Topic: {}, Partition: {}, Offset: {}",
                    event.getOrderId(),
                    result.getRecordMetadata().topic(),
                    result.getRecordMetadata().partition(),
                    result.getRecordMetadata().offset()
            );
        });
    }
}