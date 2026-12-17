# QuickBite | Portfolio notes

## Resume

**QuickBite — Food Ordering and Delivery Platform**  
Java, Spring Boot, Spring Security, Spring Data JPA, Hibernate, REST APIs, JWT, Angular 18, PostgreSQL, Redis, Kafka

- Built a four-role ordering workflow spanning restaurant search, cart checkout, restaurant approval, rider assignment, delivery and invoicing.
- Implemented transactional checkout with server-side price validation, coupon calculation and order-state checks. Enforced role and ownership checks on protected endpoints.
- Tested cash-on-delivery and simulated online payment flows through API checks and verified the customer-to-rider handoff in Chromium.

## LinkedIn project description

I built QuickBite to explore what happens after a customer clicks Place order. The Spring Boot backend validates the cart, calculates the bill and controls which role can move the order forward. The Angular app gives customers, restaurant owners, riders and administrators their own workflows.

One bug made the handoff especially interesting. Assigning a rider marked them busy, but the pickup endpoint required an available rider. I changed pickup to check the reserved rider’s identity and the order state. I also added automated tests that follow an order through delivery and invoice generation.

The local stack includes four sample accounts, cash on delivery and simulated online payments.

## Interview preparation

1. Walk through OrderServiceImpl.createOrder. Explain where the cart price is checked, why BigDecimal is used and when the cart is cleared.
2. Explain why an Angular route guard alone cannot protect an order. Show SecurityConfig and the ownership checks in the order and delivery services.
3. Demonstrate the difference between payment state and delivery state. Explain why a cash order can be confirmed while payment remains pending.
4. Describe what optimistic locking detects and how you would handle a conflicting update. Explain how you would test two owners trying to reserve one rider.
5. Keep the deployment claims precise. The local profile uses PostgreSQL, Kafka and Redis. The optional demo profile uses temporary H2 data. Explain why the consumer can receive the same event twice. A live payment gateway and public deployment are future work.
