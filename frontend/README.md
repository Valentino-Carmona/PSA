# PSA Proyectos — Frontend

Interfaz web SPA para el módulo de gestión de proyectos y tareas de PSA.

- **Producción:** [https://psa-frontend-aisz.onrender.com](https://psa-frontend-aisz.onrender.com)
- **API conectada:** [https://psa-backend-d6qk.onrender.com](https://psa-backend-d6qk.onrender.com)

## Stack tecnológico

- **Core:** React 19, TypeScript 6, Vite 8
- **UI y estilos:** Material UI 9, Emotion
- **Ruteo y estado:** TanStack Router, TanStack Query, Zustand
- **Red y seguridad:** Axios (con interceptor JWT), DOMPurify
- **Calidad:** Oxlint

## Funcionalidades principales

- **Autenticación JWT:** pantalla de ingreso (`/login`) con paneles de contexto demo, botón de autocompletado de credenciales (`admin@psa.com` / `admin`) y cierre de sesión automático ante respuestas `401`.
- **Pre-warm silencioso del backend:** al montar `LoginView` dispara un `fetch` `no-cors` en segundo plano hacia `/swagger-ui/index.html` para despertar el backend en Render mientras el usuario ingresa sus credenciales.
- **Dashboard de proyectos (`/`):** creación, edición, eliminación, filtros combinados (estado, tipo, etiquetas), alternancia entre vista lista y tablero Kanban.
- **Detalle de proyecto (`/proyectos/$id`):** gestión de tareas en vista lista y Kanban, edición de horas estimadas, estados, etiquetas y asignación de recursos.

## Estructura

```text
src/
├── components/              # ErrorBoundary, GlassCard, SuspenseLoader
├── features/
│   ├── auth/                # authApi y LoginView
│   └── projects/            # APIs y vistas/modales de proyectos, tareas y etiquetas
├── routes/                  # Rutas tipadas de TanStack Router (/, /login, /proyectos/$id)
├── store/                   # useAuthStore (persistencia de sesión JWT)
├── theme/                   # Configuración de tema MUI
├── types/                   # Tipos TypeScript (auth, project, task)
└── utils/                   # apiClient (Axios + interceptores)
```

## Configuración y ejecución local

Crear o editar `frontend/.env`:

```bash
VITE_API_URL=http://localhost:8080/api/v1
```

Comandos disponibles:

```bash
npm install        # Instala dependencias
npm run dev        # Inicia servidor de desarrollo (http://localhost:5173)
npm run lint       # Ejecuta Oxlint
npm run build      # Verifica tipos (tsc -b) y genera build de producción en dist/
npm run preview    # Previsualiza el build de producción
```
