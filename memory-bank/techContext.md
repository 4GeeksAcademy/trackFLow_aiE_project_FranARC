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

- **`uis/website/`** → Implementado (3 páginas: `index.html`, `form.html`, `privacy.html`). Sitio web público bilingüe (inglés/español) con landing, formulario de consulta de envíos y política de privacidad RGPD/CCPA. Tecnología: HTML, CSS (Tailwind), JavaScript vanilla.
  - Tests de usabilidad con Playwright en `uis/website/tests/` (47 tests: 39 frontend + 4 API + 4 cross-page, 100% pasando).
  - Servidor de tests: Python `http.server` (más estable que `npx serve`).
- **`uis/backoffice/`** → Pendiente de implementar. Albergará el panel de administración para gestión de tickets, monitorización de transportistas y configuración del sistema. Se definirá su stack cuando se inicie su desarrollo.
- **`services/`** → Parcialmente implementado. API de contacto Express en `services/api/` con endpoints:
  - `POST /api/contact` — validación de campos y almacenamiento JSON
  - `GET /api/health` — health check
  - `GET /api/contact` — listado de submissions
  - Pendiente: integración real con transportistas, motor de consultas, sistema de tickets.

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

### 5.6 Resultados Auditoría Lighthouse (Post-SEO)

- **Herramienta:** Lighthouse CLI v13.7.0 + Puppeteer + Chrome (headless).
- **Fecha:** Auditado en GitHub Codespaces (Ubuntu 24.04, Node v22.23.4).
- **Resultados index.html (página principal):**
  - **Performance: 100** — FCP/LCP ~904ms, TBT 82ms, CLS 0.000. Sin oportunidades de mejora.
  - **Accessibility: 100** — Color contrast OK, image alt OK, link names OK, ARIA OK. Skip-link funcional presente.
  - **Best Practices: 100** — Sin incidencias.
  - **SEO: 100** — Crawleable, meta description, title, hreflang, canonical, robots.txt válido, enlaces descriptivos.
- **Resultados form.html (formulario):**
  - **Performance: 100**, **Accessibility: 100**, **Best Practices: 100**.
  - **SEO: 100** — Se corrigió `<meta name="robots" content="index,follow">` para que el formulario público sea indexable (es una página de contacto funcional, no contenido sensible). Lighthouse pasó de 69 → 100.
- **Auditorías con score=null (no aplican, peso 0 en accesibilidad):** `bypass` (skip link) y `label` (no hay campos de formulario en index.html). No afectan la puntuación general.
- **Contraste:** Badge DEMO sobre fondo oscuro se corrigió usando `bg-sun` (#f4b942) + texto `ink` (#152d3e) para superar ratio 4.5:1.

### 5.7 Micro-interacciones Visuales

- **Decisión:** Añadir clases CSS personalizadas en `src/input.css` para mejorar la experiencia visual:
  - `.card-hover`: translateY(-3px) + sombra + borde brand en hover — aplicado a las 3 cards de soluciones.
  - `.btn-secondary`: borde `sun` (#f4b942) + fondo crema en hover — aplicado al CTA "Soy una marca".
  - `.track-card`: scale(1.01) en hover — aplicado al mockup de seguimiento.
  - `.badge-demo`: fondo `sun` + texto `ink` — acento visual en el badge DEMO.
  - Acento decorativo `✦` en el eyebrow de la hero con fondo `sun`.
- **Motivo:** Dotar de personalidad visual a la interfaz, aprovechar el color `sun` que solo se usaba en focus outline, y mejorar la percepción de calidad sin comprometer rendimiento.

### 5.8 Renombrado de Assets

- **Decisión:** Renombrar archivos de logo de nombres crípticos a descriptivos:
  - `logoPral.webp` → `logo-principal.webp` (logo corporativo principal)
  - `logoCli.webp` → `logo-clientes.webp` (variante para tarjeta de clientes)
  - `logoMilla.webp` → `logo-milla.webp` (variante para tarjeta de última milla)
- **Motivo:** Mejorar legibilidad del código para nuevos desarrolladores. Los nombres originales no comunicaban su propósito.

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
