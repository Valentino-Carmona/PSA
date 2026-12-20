# PSA — Módulo de gestión de proyectos

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5.0-6DB33F?style=flat&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat&logo=postgresql&logoColor=white)
![BDD Cucumber](https://img.shields.io/badge/BDD-Cucumber-23D96C?style=flat&logo=cucumber&logoColor=white)
[![CI Status](https://github.com/Valentino-Carmona/PSA/actions/workflows/ci.yml/badge.svg)](https://github.com/Valentino-Carmona/PSA/actions)
[![codecov](https://codecov.io/gh/Valentino-Carmona/PSA/graph/badge.svg)](https://codecov.io/gh/Valentino-Carmona/PSA)

---

## 01. Descripción general

**PSA Proyectos** es una aplicación full-stack (API REST + SPA) para la gestión de proyectos y tareas, desarrollada como módulo del sistema PSA (Project & Squad Administration). Permite autenticar usuarios con JWT, administrar proyectos y tareas, gestionar etiquetas, asignar recursos, calcular horas estimadas y alternar entre vista lista y tablero Kanban.

### Entorno en producción

- **Aplicación web (Frontend):** [https://psa-frontend-aisz.onrender.com](https://psa-frontend-aisz.onrender.com)
- **API REST (Backend):** [https://psa-backend-d6qk.onrender.com](https://psa-backend-d6qk.onrender.com)
- **Swagger UI:** [https://psa-backend-d6qk.onrender.com/swagger-ui/index.html](https://psa-backend-d6qk.onrender.com/swagger-ui/index.html)
- **Documentación académica original:** [Google Drive](https://drive.google.com/file/d/1e22B1wmQyQSw3FzNEy5DdK-x8szU7Pth/view?usp=drive_link)

> [!IMPORTANT]
> El backend corre en el plan gratuito de Render (`0.1 vCPU`, `512 MB RAM`). Tras inactividad se suspende y la primera petición puede demorar entre 30 y 60 segundos mientras despierta. El frontend dispara un pre-warm silencioso al cargar la pantalla de inicio de sesión para reducir la espera percibida.

### Acceso de demostración

El entorno desplegado incluye un usuario de demostración sembrado mediante la migración Flyway `V5`:

- **Correo electrónico:** `admin@psa.com`
- **Contraseña:** `admin`

### Origen académico

El proyecto nació como trabajo práctico colaborativo de 5 integrantes en la materia **Ingeniería de Software** de la **Universidad de Buenos Aires (FIUBA)**, con relevamiento semanal supervisado por Tomás Bruneleschi (PO) y Leonardo Felici (PM). El repositorio académico original se encuentra en [ValentinoCarmonaS/squad_07_2025_1c](https://github.com/ValentinoCarmonaS/squad_07_2025_1c). Posteriormente, el proyecto fue evolucionado por Valentino Carmona en este repositorio con autenticación JWT, hardening defensivo, suite TDD/BDD con pruebas de mutación, frontend completo en React y optimización de arranque en frío para Render.

---

## 02. Dominio

El módulo modela cuatro entidades principales:

- **Project:** proyecto con nombre único, tipo (`DEVELOPMENT`, `IMPLEMENTATION`), esquema de facturación (`TIME_AND_MATERIAL`, `FIXED_PRICE`), estado (`INITIATED`, `IN_PROGRESS`, `TRANSITION`), fechas planificadas, cliente, líder asignado, etiquetas y duración estimada derivada de sus tareas.
- **Task:** tarea perteneciente a un proyecto con nombre, estado (`TO_DO`, `IN_PROGRESS`, `DONE`), horas estimadas, recurso asignado, ticket asociado y etiquetas.
- **Tag:** etiqueta normalizada reutilizable tanto en proyectos como en tareas.
- **User:** usuario del sistema con credenciales hasheadas en BCrypt y rol (`ROLE_USER`, `ROLE_ADMIN`).

Además, `ExternalApiController` integra consultas hacia servicios externos de clientes y recursos del ecosistema PSA.

---

## 03. Arquitectura

El repositorio está organizado como monorepo con dos aplicaciones desacopladas (`backend/` y `frontend/`).

### 3.1. Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Backend** | Java 21 LTS, Spring Boot 3.5.0, Spring Security (JWT), Spring Data JPA, Spring Validation |
| **Persistencia** | PostgreSQL (Neon), Flyway (`V1`–`V6`), HikariCP |
| **Documentación API** | Springdoc OpenAPI / Swagger UI 2.7.0 |
| **Resiliencia y seguridad** | Bucket4j 8.10.1 (rate limiting), JJWT 0.11.5, validación estricta en DTOs |
| **Frontend** | React 19, TypeScript 6, Vite 8, Material UI 9, TanStack Router, TanStack Query, Zustand, Axios |
| **Testing y calidad** | JUnit 5, Mockito, Cucumber BDD, JaCoCo, PIT Mutation Testing, Oxlint |
| **Despliegue** | Docker multi-stage (Temurin 21 Alpine + AppCDS), Render, GitHub Actions |

### 3.2. Estructura del repositorio

```text
.
├── backend/
│   ├── Dockerfile
│   ├── Makefile
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/psa/proyecto_api/
│       │   │   ├── config/          # ApplicationConfig, ExternalApiConfig, KeepAlive
│       │   │   ├── controller/      # Auth, Project, Task, Tag, ExternalApi
│       │   │   ├── dto/             # Request y Response DTOs
│       │   │   ├── exception/       # GlobalExceptionHandler y excepciones de dominio
│       │   │   ├── mapper/          # Conversión entidad <-> DTO
│       │   │   ├── model/           # Project, Task, Tag, User y enums
│       │   │   ├── repository/      # Repositorios Spring Data JPA
│       │   │   ├── security/        # SecurityConfig, JWT y RateLimitingFilter
│       │   │   ├── service/         # Lógica de negocio (interfaces e impl)
│       │   │   ├── specification/   # Especificaciones dinámicas de filtrado
│       │   │   └── ProyectoApiApplication.java
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/    # Migraciones Flyway (V1–V6)
│       └── test/                    # Tests unitarios, integración, seguridad y Cucumber BDD
├── frontend/                        # SPA en React 19 + Vite (ver frontend/README.md)
├── docs/                            # Relevamiento, HDU, minutas y trazabilidad
├── .github/workflows/ci.yml         # Pipeline CI/CD en Java 21
└── docker-compose.yml               # Orquestación local del backend
```

### 3.3. Migraciones de base de datos

| Versión | Descripción |
| :--- | :--- |
| `V1` | Esquema de proyectos (`projects`) |
| `V2` | Esquema de tareas (`tasks`) |
| `V3` | Esquema de etiquetas y tablas intermedias (`tags`, `project_tags`, `task_tags`) |
| `V4` | Índices y triggers |
| `V5` | Esquema de usuarios (`users`) y usuario administrador de demostración |
| `V6` | Alineación de columnas PK/FK y secuencias a `BIGINT` |

### 3.4. Optimización de arranque en frío (Render Free Tier)

Para operar con estabilidad dentro de `0.1 vCPU` y `512 MB RAM` sin modificar ningún contrato de la API:

- **Imagen Docker con AppCDS ([Dockerfile](backend/Dockerfile)):** extrae el fat JAR en compilación (`jarmode=tools extract`), genera un archivo AppCDS (`application.jsa`) en la etapa JRE 21 Alpine como usuario no-root (`1001`) y ejecuta la JVM con `-XX:+UseSerialGC -Xms128m -Xmx320m -XX:TieredStopAtLevel=1 -XX:CICompilerCount=1 -XX:SharedArchiveFile=application.jsa`.
- **Arranque diferido y conexiones ([application.properties](backend/src/main/resources/application.properties)):** habilita `spring.data.jpa.repositories.bootstrap-mode=lazy` para diferir el parseo ANTLR de queries `@Query`, unifica el DataSource de Flyway con HikariCP (`minimum-idle=1`, `maximum-pool-size=5`), fija `ddl-auto` por defecto en `none`, desactiva metadata JDBC innecesaria y JMX, y pospone la primera ejecución de [KeepAlive.java](backend/src/main/java/com/psa/proyecto_api/config/KeepAlive.java) (`initialDelay = 60000`).
- **Pre-warm silencioso ([LoginView.tsx](frontend/src/features/auth/components/LoginView.tsx)):** al montar la vista de login dispara un `fetch` `no-cors` hacia `/swagger-ui/index.html` para iniciar el despertar del backend en segundo plano.

Bajo simulación local en Docker con `--cpus=0.1 --memory=512m --memory-swap=512m`, el arranque hasta `HTTP 200` en `/swagger-ui/index.html` descendió a **~51–59 segundos** con un consumo estable de **~181 MiB de RAM** (`35%` del límite, sin OOM).

---

## 04. Testing y aseguramiento de calidad

La suite automatizada del backend cuenta con **309 tests** que cubren dominio, servicios, mappers, controladores, filtros de seguridad y **94 escenarios End-to-End en Cucumber BDD** distribuidos en 16 archivos `.feature`.

### Cobertura de código (JaCoCo)

- **Instruction coverage:** `94.95%` (`3331 / 3508`)
- **Branch coverage:** `85.04%` (`216 / 254`)

### Pruebas de mutación (PIT)

El pipeline ejecuta **Mutation Testing** (Pitest) sobre el núcleo de negocio (`model`, `mapper`, `service`):

- **Mutantes generados:** `299`
- **Mutantes asesinados (killed):** `256 (86%)`
- **Fuerza de tests (test strength):** `92%`

---

## 05. Inicio rápido

### Prerrequisitos

- Java 21 (JDK instalado y configurado en `PATH`)
- Maven (o el wrapper `./mvnw` incluido en `backend/`)
- Node.js 20+ y npm (para el frontend)
- Instancia PostgreSQL (Neon o local)

### Backend

```bash
cd backend
cp .env.example .env
# Editar .env con las credenciales de PostgreSQL
```

Variables de entorno principales en `backend/.env`:

```bash
PGHOST=tu_host
PGDATABASE=tu_db
PGUSER=tu_usuario
PGPASSWORD=tu_contraseña

PSA_JPA_HIBERNATE_DDL_AUTO=none
PSA_JPA_SHOW_SQL=false
PSA_FLYWAY_ENABLED=true
FRONTEND_URL=http://localhost:5173
PORT=8080
```

Ejecución y pruebas:

```bash
cd backend
./mvnw spring-boot:run                                  # Levanta la API en http://localhost:8080
./mvnw -B verify jacoco:report                          # Suite completa (309 tests) + cobertura
./mvnw -B test-compile pitest:mutationCoverage          # Pruebas de mutación
```

Comandos adicionales disponibles en `backend/Makefile`: `make dev`, `make test`, `make build`, `make up`, `make down`, `make flyway-info`, `make db-reset`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La interfaz quedará disponible en `http://localhost:5173` apuntando por defecto a `http://localhost:8080/api/v1` (configurable mediante `VITE_API_URL`). Más detalles en [frontend/README.md](frontend/README.md).

---

## 06. Seguridad y resiliencia

- **Prevención de inyecciones (XSS, SQLi):** validación estricta con Bean Validation y `@Pattern` en DTOs, como en [CreateProjectRequest.java](backend/src/main/java/com/psa/proyecto_api/dto/request/CreateProjectRequest.java).
- **Rate limiting (mitigación DoS):** [RateLimitingFilter.java](backend/src/main/java/com/psa/proyecto_api/security/RateLimitingFilter.java) basado en `Bucket4j` limita a **200 req/min por IP** y responde `429 Too Many Requests` ante excesos.
- **Autenticación JWT y manejo de errores:** [JwtAuthenticationFilter.java](backend/src/main/java/com/psa/proyecto_api/security/JwtAuthenticationFilter.java) y [JwtAuthenticationEntryPoint.java](backend/src/main/java/com/psa/proyecto_api/security/JwtAuthenticationEntryPoint.java) validan tokens y devuelven `401 Unauthorized` estructurado sin filtrar trazas internas.
- **Suite defensiva:** [SecurityEdgeCaseIntegrationTest.java](backend/src/test/java/com/psa/proyecto_api/security/SecurityEdgeCaseIntegrationTest.java) verifica límites de tasa, tokens adulterados y payloads maliciosos en cada ejecución de CI.

---

## Autores

Desarrollado originalmente por el equipo del Squad 07 — Ingeniería de Software, FIUBA (2025):

- **Valentino Carmona** — [github.com/ValentinoCarmonaS](https://github.com/ValentinoCarmonaS)
- Bruno Contreras
- Juan S. Burgos
- muribe
