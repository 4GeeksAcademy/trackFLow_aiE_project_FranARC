# Technical Context: TrackFlow AI Engineering Integration

## 1. Stack Tecnológico General (Monorepo)

- **Entorno de Desarrollo:** GitHub Codespaces (`bug-free train`) sobre contenedor Docker (`devcontainer`).
- **Control de Versiones:** Git y GitHub (Rama activa: `feature/agent-memory-bank`).
- **Lenguajes principales:**
  - Python / TypeScript (según la capa de servicios y agentes).
- **Gestión de Dependencias y Paquetes:** Estructura de monorepo organizada en carpetas (`services/`, `shared/`, `agents/`, `skills/`).

## 2. Tecnologías Clave para el Alcance Seleccionado

- **Capa de Agentes e IA:** Modelos de lenguaje integrados mediante la plataforma de la academia / proveedores externos, gobernados por el banco de memoria y reglas estrictas de agentes (`AGENTS.md`).
- **Integraciones y APIs (Última Milla):** Endpoints unificados para consultar el estado de envíos entre múltiples transportistas (UPS, FedEx, MRW, SEUR, DHL y transportistas locales).
- **Automatización y Tickets (Experiencia del Cliente):**
  - Motor de procesamiento de consultas para resolución automática.
  - Sistema unificado de generación de tickets de respaldo para escalado humano (_Man-in-the-Loop_).

## 3. Estructura de Carpetas del Código de Producto

El código de producto se organiza en las siguientes rutas dentro del monorepo:

```
./
├── uis/                          # Interfaces de usuario (Frontend)
│   ├── website/                  #   Sitio web público (landing, formularios, consulta de envíos)
│   └── backoffice/               #   Panel de administración interno (gestión de tickets, transportistas)
├── services/                     # Servicios backend (APIs, lógica de negocio, integraciones)
├── agents/                       # Agentes de IA (skills reutilizables)
├── skills/                       # Habilidades específicas para los agentes
├── shared/                       # Código compartido entre servicios (tipos, utilidades)
├── packages/                     # Paquetes distribuibles compartidos
├── data/                         # Datos de prueba, semillas y configuraciones
├── docs/                         # Documentación general del proyecto
├── infra/                        # Configuración de infraestructura (despliegue, CI/CD)
├── internal/                     # Herramientas y utilidades internas del equipo
├── mcps/                         # Configuración de MCPs
├── scripts/                      # Scripts de automatización
├── workflows/                    # Definiciones de flujos de trabajo
└── memory-bank/                  # Memoria persistente del agente
```

- **`uis/website/`** → Ya implementado parcialmente. Contiene la landing page pública bilingüe (inglés/español), el formulario de consulta de envíos y el formulario de solicitud de servicio. Tecnología: HTML, CSS (Tailwind), JavaScript vanilla.
- **`uis/backoffice/`** → Pendiente de implementar. Albergará el panel de administración para gestión de tickets, monitorización de transportistas y configuración del sistema. Se definirá su stack cuando se inicie su desarrollo.
- **`services/`** → Pendiente de implementar. Contendrá las APIs REST/GraphQL, la lógica de integración con transportistas, el motor de procesamiento de consultas y el sistema unificado de tickets.

## 4. Restricciones Técnicas y de Seguridad

- **Protección de Credenciales:** Prohibido subir claves de API, tokens o secretos al repositorio. Uso obligatorio de variables de entorno (`.env`) y exclusión estricta en `.gitignore`.
- **Aislamiento de Contexto:** Los agentes deben consultar siempre el `memory-bank/` antes de ejecutar tareas complejas para evitar alucinaciones o pérdida de directrices de negocio.
- **Commits Atómicos:** Cada hito funcional debe validarse localmente antes de registrar cambios semánticos en Git.
- **Respeto a la Estructura de Producto:** Todo nuevo código de producto debe ubicarse estrictamente dentro de las rutas definidas en la sección 3 (`uis/`, `services/`, etc.). Ningún agente debe crear carpetas de producto en la raíz del repositorio.

## 5. Decisiones Técnicas de la Sesión (SEO y Frontend)

### 5.1 Estrategia de Redirección (SEO)

- **Decisión:** Usar `window.location.replace()` en JavaScript en vez de `<meta http-equiv="refresh">`.
- **Motivo:** Google penaliza el `http-equiv="refresh"` como redirección engañosa. `replace()` mantiene el historial limpio y no activa warnings de SEO.
- **Aplicado en:** `uis/website/application.html` (página puente hacia `form.html`).

### 5.2 Optimización de Imágenes

- **Formato elegido:** WebP con calidad 80, en lugar de PNG.
- **Tamaño retina:** Las imágenes se redimensionan a 282×88 (el doble de las dimensiones mostradas 141×44 / 140×auto) para soporte de pantallas de alta densidad (Retina/HiDPI).
- **Herramienta:** `sharp-cli` (v6.1.0) — se instaló como devDependency en `uis/website/package.json`.
- **Reducción obtenida:** ~94% (266 KB → 16.5 KB total entre los 3 logos).
- **Favicon:** Generado desde el logo principal a 32×32 PNG. Apple touch icon a 180×180 PNG.

### 5.3 Contraste y Accesibilidad (WCAG AA)

- **Decisión:** Cambiar `text-slate-500` (#64748b) → `text-slate-600` (#475569) en todos los textos de footer y notas secundarias.
- **Ratio resultante:** ~5.6:1 (supera el mínimo WCAG AA de 4.5:1).

### 5.4 Etiquetas Canónicas

- **Decisión:** Añadir `<link rel="canonical">` con URL absoluta en todas las páginas (`index.html`, `form.html`, `application.html`) para evitar contenido duplicado ante múltiples rutas de acceso.

### 5.5 Imágenes con Dimensiones Explícitas

- **Decisión:** Añadir atributos `width="282" height="88"` a todas las etiquetas `<img>`.
- **Motivo:** Eliminar Cumulative Layout Shift (CLS), métrica Core Web Vital que afecta al SEO.

## 6. Flujo de Trabajo con Ramas (Git Workflow)

- **Rama activa de desarrollo:** `feature/agent-memory-bank` — toda la implementación se realiza aquí.
- **Propagación:** Tras cada hito funcional, se mergea a `main` (despliegue) y a `develop` (integración).
- **Ramas congeladas:** `actualiza-company` y `actualiza-company-choice` — solo contienen la elección inicial de TrackFlow, no se tocan.
- **Commits atómicos:** Cada cambio significativo se commitea por separado con mensaje semántico (feat/fix/docs/chore) y se sube inmediatamente a GitHub para respaldo.

## 7. Herramientas del Frontend (uis/website/)

| Herramienta            | Versión | Propósito                                                                |
| ---------------------- | ------- | ------------------------------------------------------------------------ |
| Tailwind CSS           | 4.x     | Framework CSS utility-first, compilado desde `src/input.css`             |
| Sharp CLI              | 6.1.0   | Optimización y conversión de imágenes a WebP                             |
| JavaScript vanilla     | —       | Validación de formularios (`validation.js`) e interactividad (`site.js`) |
| PostCSS (via Tailwind) | —       | Procesamiento de CSS con `@tailwindcss/cli`                              |

> **Nota:** El CSS se genera desde Tailwind con `npm run build`, que produce `dist/styles.css` minificado. No se edita `dist/` directamente.
