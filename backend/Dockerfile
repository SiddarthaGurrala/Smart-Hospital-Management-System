# Stage 1: Build Spring Boot application
FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

COPY .mvn .mvn
COPY mvnw pom.xml ./

RUN sed -i 's/\r$//' mvnw && chmod +x mvnw

RUN ./mvnw dependency:go-offline -B

COPY src ./src

RUN ./mvnw clean package -DskipTests -B


# Stage 2: Run Spring Boot application
FROM eclipse-temurin:21-jre

WORKDIR /app

RUN groupadd --system medisync && \
    useradd --system --gid medisync medisync

COPY --from=build /app/target/*.jar app.jar

USER medisync

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]