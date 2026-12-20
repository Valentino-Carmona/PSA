# Etapa 1: Builder
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Optimización de caché: copiar primero solo archivos de dependencias
COPY .mvn/ .mvn
COPY mvnw pom.xml ./

# Dar permisos al wrapper y descargar dependencias (se cachea si pom.xml no cambia)
RUN chmod +x ./mvnw && \
    ./mvnw dependency:go-offline -B

# Copiar el código fuente, compilar y extraer el fat JAR para evitar descompresión en runtime
COPY src ./src
RUN ./mvnw clean package -DskipTests && \
    cp target/*.jar app.jar && \
    java -Djarmode=tools -jar app.jar extract --destination /app/application

# Etapa 2: Producción (Runtime)
FROM eclipse-temurin:21-jre-alpine AS runtime

# Hardening: Crear grupo y usuario no-root y asignar ownership del directorio de trabajo
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup && \
    mkdir -p /app && \
    chown appuser:appgroup /app

WORKDIR /app

# Copiar la aplicación extraída desde el builder y asignar ownership
COPY --from=builder --chown=appuser:appgroup /app/application ./

# Cambiar al usuario no-root antes de generar el archivo AppCDS con el mismo JRE y flags de runtime
USER 1001

# Training run para generar AppCDS (sin requerir conexión a base de datos)
RUN java \
  -XX:+UseSerialGC \
  -Xms128m \
  -Xmx320m \
  -XX:TieredStopAtLevel=1 \
  -XX:CICompilerCount=1 \
  -XX:ArchiveClassesAtExit=application.jsa \
  -Dspring.context.exit=onRefresh \
  -Dspring.flyway.enabled=false \
  -Dspring.datasource.hikari.initialization-fail-timeout=-1 \
  -DPGHOST=localhost \
  -DPGDATABASE=dummy \
  -DPGUSER=dummy \
  -DPGPASSWORD=dummy \
  -jar app.jar

ENV PORT=8080
EXPOSE ${PORT}

# Healthcheck nativo: verifica que la UI de Swagger responda (garantizando que la API levantó)
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --spider -q http://localhost:${PORT}/swagger-ui/index.html || exit 1

# Comando de ejecución optimizado para contenedores con poca CPU y 512 MB RAM (Render Free)
CMD ["java", "-XX:+UseSerialGC", "-Xms128m", "-Xmx320m", "-XX:TieredStopAtLevel=1", "-XX:CICompilerCount=1", "-XX:SharedArchiveFile=application.jsa", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]