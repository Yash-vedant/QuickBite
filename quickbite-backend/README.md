# QuickBite backend

Open this folder in IntelliJ as a Maven project with JDK 21. The main class is com.quickbite.QuickbiteBackendApplication. Run the included QuickBite local configuration or set the program argument `--spring.profiles.active=local`.

Start the database, cache and broker first. From this directory run `docker compose -f ../compose.yaml up -d --wait postgres redis kafka`. If you already started the full Docker stack, stop the backend container before running the same server in IntelliJ.

The local API listens on port 8080. Use [Swagger UI](http://localhost:8080/swagger-ui.html) and [health](http://localhost:8080/actuator/health). See the [project guide](../README.md) for demo accounts, the Angular client, tests and Docker commands.
