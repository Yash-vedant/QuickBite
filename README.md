# QuickBite

**A full-stack food delivery application built with Java 21, Spring Boot and Angular.**

Customers place orders, restaurant owners prepare them, delivery partners complete the handoff, and administrators monitor the platform. Each role has its own workspace backed by a shared REST API.

[Gallery](#gallery) · [Architecture](#architecture) · [Run locally](#run-locally) · [REST API](#rest-api) · [Tests](#tests)

![QuickBite home page with restaurant and dish search](docs/screenshots/home.webp)

## Gallery

| Customer | Restaurant owner |
| --- | --- |
| ![Order history with status filters](docs/screenshots/orders.webp) | ![Green Leaf Kitchen dashboard](docs/screenshots/restaurant.webp) |
| Track orders, review payments and open past purchases. | Manage menus, review incoming orders and assign delivery partners. |
| **Delivery partner** | **Administrator** |
| ![Delivery availability and workload](docs/screenshots/delivery.webp) | ![Admin dashboard with order distribution](docs/screenshots/admin.webp) |
| Set availability, review assignments and confirm delivery. | Manage users, restaurants, delivery partners, coupons and support tickets. |

<details>
<summary><strong>Explore the customer journey</strong> · Categories, offers, menu and cart</summary>

| Browse by category | Find a checkout offer |
| --- | --- |
| ![Cuisine categories](docs/screenshots/categories.webp) | ![Coupon with minimum order amount](docs/screenshots/offers.webp) |
| **Choose dishes** | **Adjust quantities** |
| ![Menu with prices and availability](docs/screenshots/menu.webp) | ![Shopping cart with subtotal](docs/screenshots/cart.webp) |

</details>

<details>
<summary><strong>Behind the counter</strong> · Restaurant orders and platform analytics</summary>

| Restaurant order details | Platform analytics |
| --- | --- |
| ![Itemised order and status controls](docs/screenshots/kitchen.webp) | ![Delivery rate and orders by status](docs/screenshots/analytics.webp) |

</details>

### Follow one order

Order **#309fb542** appears in both the customer history and Green Leaf Kitchen’s dashboard. The restaurant received one Dal Tadka (₹179) and one Butter Chicken (₹329). The backend calculated ₹508 in food, ₹25.40 in tax and ₹40 for delivery, giving a total of **₹573.40**. The order cards display whole rupees.

| Stage | Who takes action |
| --- | --- |
| `PLACED` | The customer checks out. The backend validates availability and prices, saves the order and clears the cart. |
| `CONFIRMED` → `PREPARING` | The restaurant accepts the order and starts cooking. |
| `READY_FOR_PICKUP` | The restaurant assigns an available delivery partner. |
| `OUT_FOR_DELIVERY` → `DELIVERED` | The assigned partner confirms pickup and delivery. Cash-on-delivery payments become paid on delivery. |

Customers can cancel a placed or confirmed order. Payments and refunds are simulated. No money changes hands.

## Architecture

QuickBite uses a single Spring Boot application organised by business domain. Angular calls the API through Nginx in Docker or the Angular development proxy when running from source.

```mermaid
flowchart TD
    UI[Angular 18] -->|HTTP| Proxy[Nginx or Angular dev proxy]
    Proxy -->|REST| API[Spring Boot 4 · Java 21]
    API -->|JPA and Hibernate| DB[(PostgreSQL)]
    API -->|Cache and rate limits| R[(Redis)]
    API -->|After commit| K[Apache Kafka]
    K --> N[Spring notification consumer]
    N -->|Save notifications| DB
```

### Backend decisions

- **Access control.** Spring Security authenticates requests using JWTs. BCrypt protects stored passwords. Service methods check resource ownership, including which partner can update a delivery.
- **Checkout consistency.** The order service uses Java `BigDecimal` for money. A database transaction keeps order creation, line items and cart clearing together. JPA version fields detect concurrent changes.
- **Caching.** Redis stores restaurant and menu responses. Menu changes invalidate cached entries. Redis also maintains request counters.
- **Notifications.** Spring publishes order-created events to Kafka after the database commit. Consumers persist notifications. The backend also supports WebSocket messaging. Refresh an open order page to see changes made by another role.

### Data model

| Domain | Tables and relationships |
| --- | --- |
| Accounts | `users` own `addresses` and link to `delivery_partners` or `restaurants` according to role. |
| Discovery | `restaurants` offer `menu_items`. Customers can save `favorites` and write `reviews`. |
| Checkout | `carts` contain `cart_items`. Eligible `coupons` reduce the checkout total. |
| Fulfilment | `orders` link customers, restaurants and assigned partners. `order_items`, `payments` and `invoices` record purchase details. |
| Communication | `notifications` and `support_tickets` link back to users. |

## Run locally

Install Git and Docker with Compose v2. On Windows, start Docker Desktop in Linux container mode.

```bash
git clone https://github.com/Yash-vedant/QuickBite.git
cd QuickBite
docker compose up -d --build --wait
docker compose ps
```

Open [QuickBite](http://localhost:4200) · [Swagger UI](http://localhost:8080/swagger-ui.html) · [API health](http://localhost:8080/actuator/health)

The stack runs Angular with Nginx, Spring Boot, PostgreSQL, Redis and Kafka. The local profile seeds sample records when the users table is empty. The screenshots show a separate local dataset, so names and totals will vary. See [SETUP.md](SETUP.md) for the sample accounts and a walkthrough.

Use a fresh local database. Keep custom values for `DB_PASSWORD` and `JWT_SECRET` in an untracked `.env` file. Without a fixed signing key, sign in again after a backend restart.

```bash
docker compose logs --tail=80 backend
docker compose down
```

The second command stops the stack and preserves named volumes.

<details>
<summary><strong>Develop with IntelliJ IDEA and VS Code</strong></summary>

Use JDK 21 and Node.js 22. From the repository root, start only the infrastructure.

```bash
docker compose stop frontend backend
docker compose up -d --wait postgres redis kafka
docker compose port postgres 5432
```

1. Open `quickbite-backend` in IntelliJ as a Maven project. Run `com.quickbite.QuickbiteBackendApplication` with `--spring.profiles.active=local`.
2. Set `DB_PORT` to the host port printed above, for example `15432`. Set `DB_PASSWORD` if customised. If PostgreSQL rejects the Asia/Calcutta time zone, add `-Duser.timezone=Asia/Kolkata` to the JVM options.
3. Open `quickbite-frontend` in VS Code. Run `npm ci` and then `npm start`. The development proxy forwards API calls to port 8080.

Inside Docker, the backend connects to `postgres:5432` regardless of the published host port.

</details>

## REST API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Sign in and receive a token |
| GET | `/api/restaurants` | Browse restaurants |
| GET | `/api/restaurants/{restaurantId}/menu/available` | List available dishes |
| POST | `/api/cart/items` | Add a dish to the cart |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/my` | Retrieve customer order history |
| GET | `/api/orders/restaurant/{restaurantId}` | Review a restaurant’s orders |
| GET | `/api/orders/delivery/my` | List assigned deliveries |

Protected requests use `Authorization: Bearer <token>`. See the [OpenAPI document](http://localhost:8080/v3/api-docs) for request and response schemas.

## Tests

| Location | Command |
| --- | --- |
| `quickbite-backend` | `./mvnw test` or `mvnw.cmd test` on Windows |
| `quickbite-frontend` | `npm ci`, then `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless` |
| Repository root | `python smoke.py` against an isolated local stack with sample data |

The smoke test creates orders and changes sample records. Use a disposable test database.

## Next steps

- Add a transactional outbox so failed Kafka publications can be retried after a database commit.
- Integrate a payment provider sandbox and verify webhook signatures.
- Add automated browser tests for the handoff between the restaurant and delivery partner.

---

Built by [Yash Raj](https://github.com/Yash-vedant)
