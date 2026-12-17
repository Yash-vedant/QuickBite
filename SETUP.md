# QuickBite

A full-stack food ordering project with an Angular 18 client and a Java Spring Boot REST API. Docker Compose runs the app, PostgreSQL 17, Redis 7 and a single-node Kafka 4.2.1 broker. The frontend uses Nginx to serve the Angular build and proxy API requests.

## Start on Windows

Install Docker Desktop with Linux containers enabled. Extract the whole archive into a short path such as C:\Projects. Keep both project folders next to compose.yaml. From that directory, double-click start-windows.cmd or run the following in PowerShell.

```powershell
docker compose up -d --build --wait
docker compose ps
```

The first build downloads Maven and npm dependencies and can take several minutes. You only need Docker for this mode. Open [QuickBite](http://localhost:4200/login), [Swagger UI](http://localhost:8080/swagger-ui.html) or [API health](http://localhost:8080/actuator/health).

| Open this folder | Editor | Entry point |
| --- | --- | --- |
| quickbite-backend | IntelliJ IDEA | pom.xml and com.quickbite.QuickbiteBackendApplication |
| quickbite-frontend | VS Code | package.json and src/app/app.routes.ts |

While all five containers are running, edit in either IDE and rebuild the changed service from the root. Avoid starting another copy on the same ports.

```powershell
docker compose up -d --build --wait backend frontend
docker compose logs --tail=80 backend
docker compose down
```

The last command stops the stack. Named volumes retain PostgreSQL data and Kafka logs. Redis is a disposable cache. Avoid the volume removal flag if you want to keep your data. A new signing key is generated at backend startup unless JWT_SECRET is set. Sign in again after restarting. Use the optional .env.example before the first boot if you want custom credentials. Never commit .env.

## Debug with IntelliJ and VS Code

This alternative keeps infrastructure in Docker and runs both applications from source. Use JDK 21, Node.js 22 and npm. Start from the root.

```powershell
docker compose stop frontend backend
docker compose up -d --wait postgres redis kafka
```

1. Open quickbite-backend as a Maven project in IntelliJ. Select JDK 21 and reload Maven. Select the included QuickBite local configuration or run QuickbiteBackendApplication with program argument `--spring.profiles.active=local`. If you customised DB_PASSWORD or JWT_SECRET, set the matching environment variables in IntelliJ. Enable annotation processing for Lombok if needed.
2. Open quickbite-frontend in VS Code. In its terminal run `npm ci` once and then `npm start`. The included proxy.json forwards /api to Spring Boot. You can also use the tasks under Terminal → Run Task.
3. Open http://localhost:4200/login. Angular reloads after edits. Restart the backend after Java changes. Stop the IDE processes before switching back to full Docker mode.

The equivalent backend command from quickbite-backend in PowerShell is `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"`. On macOS or Linux run `./mvnw spring-boot:run -Dspring-boot.run.profiles=local`.

| Service | From the host | From the Compose network |
| --- | --- | --- |
| Angular | localhost:4200 | frontend:80 |
| Spring Boot | localhost:8080 | backend:8080 |
| PostgreSQL | localhost:5432 | postgres:5432 |
| Redis | localhost:6379 | redis:6379 |
| Kafka | 127.0.0.1:19092 | kafka:9092 |

The database is quickbite_db and the local database user is postgres. The default local database password is quickbite_local_only. Use a fresh project database. The local profile only creates sample records when the users table is empty. It does not overwrite an existing account. This stack uses local credentials and plaintext broker connections and should stay on your own machine.

## Walk through one order

Each sample account uses `QuickBite@123`. Public registration creates a customer. Open separate browser profiles for simultaneous logins because tabs within a profile share local storage.

| Account | Actions |
| --- | --- |
| customer@quickbite.test | Search for biryani, open Deccan Kitchen, add Chicken Biryani, enter a sample address and apply BITE50. Choose cash on delivery. |
| owner@quickbite.test | Open Deccan Kitchen → Orders. Choose Confirmed, then Preparing, then assign Ravi Kumar. |
| rider@quickbite.test | Accept the pickup and confirm delivery. |
| admin@quickbite.test | View analytics, manage users and restaurants, create coupons or resolve support tickets. |

Refresh the customer order to view the invoice. The sample ₹240 biryani costs ₹242 after ₹40 delivery, ₹12 tax and a ₹50 coupon. BITE50 lasts 30 days from first startup and allows 100 uses. Refresh open pages after another role changes an order. All payments and refunds are simulated. Use sample data only.

## Backend design

Spring Security validates JWTs and checks account status and roles. Service methods check ownership. Checkout uses BigDecimal, revalidates menu prices and availability, saves order lines and clears the cart within a transaction. Version columns detect conflicting updates. The restaurant reserves an available rider. The assigned rider confirms pickup and delivery. Cash orders stay pending until delivery.

Redis caches restaurant and menu DTOs and supplies request counters. Menu changes evict the corresponding caches. Spring publishes order-created events to Kafka after database commit. Consumers process the events and store customer and restaurant notifications. Broker delivery is asynchronous. The project has no durable transactional outbox or live payment integration.

The separate demo profile uses temporary H2 data, in-process notifications and no Redis. The Docker configuration uses the local profile with persistent PostgreSQL.

## Checks

- In quickbite-backend run `.\mvnw.cmd test` on Windows or `./mvnw test` on Linux. The tests use the demo profile.
- In quickbite-frontend run `npm ci`, `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless` with Chrome installed.
- On an isolated seeded stack run `python smoke.py` from the root. This writes test orders, edits the sample profile, tests rider availability and changes menu availability temporarily. Allow up to one minute for Kafka group reassignment after a restart.
- For a browser walkthrough run `python -m pip install playwright`, `python -m playwright install chromium`, then `python browser_test.py`. Start with an empty sample cart and an available demo rider. Both scripts require Python 3.

If a port is occupied, stop any duplicate local process. If a service stays unhealthy, run `docker compose ps` and `docker compose logs --tail=100`. For a stale login after a restart, sign out and sign back in.
