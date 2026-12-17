FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
COPY src src
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache curl && adduser -D quickbite
WORKDIR /app
COPY --from=build /build/target/*.jar app.jar
USER quickbite
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
