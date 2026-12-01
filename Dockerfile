# Build stage using official Eclipse Temurin Java 25 JDK
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

COPY . .

RUN if [ -f "./mvnw" ]; then \
      chmod +x mvnw && ./mvnw clean package -DskipTests -B; \
    else \
      apt-get update && apt-get install -y maven && mvn clean package -DskipTests -B; \
    fi

# Runtime stage using slim Java 25 JRE
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
