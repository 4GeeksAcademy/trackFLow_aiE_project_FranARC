# Progress: TrackFlow AI Engineering Integration

## Lo que funciona / Hitos completados

- [x] Configuración inicial del monorepo y sincronización con GitHub (`trackFLow_aiE_project_FranARC`).
- [x] Definición estratégica de la empresa y selección del alcance en `company-choice.md` (Experiencia del Cliente y Última Milla).
- [x] Creación de la rama de trabajo `feature/agent-memory-bank` en el Codespace (`bug-free train`).
- [x] Creación del Banco de Memoria (`memory-bank/`) con `projectBrief.md` y `techContext.md`.

## En qué estamos trabajando ahora

- [x] Creación del archivo `progress.md` en el banco de memoria.
- [x] Redacción y configuración del archivo raíz `AGENTS.md` (reglas de comportamiento para los agentes de IA).
- [x] Plan e implementación inicial del sitio público TrackFlow en `uis/website/` (landing y formulario bilingües, frontend de demostración).

## Próximos pasos pendientes

- [x] Configuración de reglas avanzadas en `.agents/rules/`.
- [x] Implementación de la primera _skill_ reutilizable del monorepo (`skills/`).
- [x] Primer commit atómico y subida de la rama a GitHub (`git push`).
- [x] Documentación explícita de la estructura de carpetas de producto (`uis/`, `services/`, etc.) en `memory-bank/`, `AGENTS.md` y `.agents/rules/`.
- [x] Sincronización y alineación de ramas: `main` local actualizada con `origin/main`, merge en `feature/agent-memory-bank`, y `develop` actualizada con todo el trabajo.
- [x] Mejora SEO del sitio web: `robots.txt`, `sitemap.xml`, Open Graph, Twitter Cards, hreflang, meta robots, y eliminación de `http-equiv=refresh`.
- [x] Optimización de imágenes: conversión PNG → WebP (~94% de reducción: 266 KB → 16.5 KB), dimensiones explícitas (width/height) para eliminar CLS.
- [x] Corrección de contraste WCAG AA: `text-slate-500` → `text-slate-600` (ratio 4.46:1 → ~5.6:1).
- [x] Añadido favicon (32×32), apple-touch-icon (180×180) y etiquetas `rel="canonical"` en todas las páginas.
- [x] Documentación completa de decisiones técnicas y hallazgos SEO en `memory-bank/` (techContext.md sección 5-7, projectBrief.md sección 6).
- [x] Auditoría Lighthouse completada: **index.html 100/100** en Performance, Accessibility, Best Practices y SEO. form.html: 100/100 en rendimiento y accesibilidad, SEO 69 (deliberado, incluye `noindex` intencionalmente).
- [x] Issues menores de accesibilidad identificados: `bypass` y `label` en index.html (score=null, peso=0 — no afectan puntuación).
- [x] Revisión visual de logos e identidad completada. Logos renombrados: `logoPral` → `logo-principal`, `logoCli` → `logo-clientes`, `logoMilla` → `logo-milla`.
- [x] Micro-interacciones añadidas: `.card-hover` (cards de soluciones), `.btn-secondary` (CTA "Soy una marca"), `.track-card` (mockup seguimiento), `.badge-demo` (acento `sun`).
- [x] Acento `sun` (#f4b942) usado visualmente: badge DEMO amarillo, icono decorativo en eyebrow de hero.
- [x] **SEO form.html corregido**: `noindex, follow` → `index, follow`. Ahora **100/100** también en SEO.
- [x] Contraste corregido en badge DEMO sobre fondo oscuro (3.21:1 → OK con fondo `sun` + texto `ink`).
- [x] **SEO crawlability: enlaces directos a form.html** — 6 enlaces en `index.html` cambiados de `application.html` a `form.html` para eliminar la cadena de redirección vía JavaScript. `application.html` se mantiene como redirect de compatibilidad. Mejora transmisión de autoridad SEO y crawlabilidad.
- [x] **Política de privacidad RGPD/CCPA**: Nueva página `privacy.html` bilingüe (ES/EN) con i18n, secciones de privacidad, enlaces de email y enlace de volver al inicio. Enlazada desde footer y navegación de todas las páginas.
- [x] **Backend API para formulario de contacto**: Nuevo servicio Express en `services/api/` con:
  - `POST /api/contact` — validación completa de campos (nombre, email, teléfono, ruta, razón, mensaje, tracking)
  - `GET /api/health` — health check
  - `GET /api/contact` — listado de submissions
  - Almacenamiento en JSON con IDs de seguimiento únicos (formato TF-XXXXXXXXXXXX-XXXX)
  - Logging estructurado con timestamps y niveles (INFO, WARN, ERROR)
- [x] **Tests de usabilidad con Playwright (47 tests)**:
  - 39 tests frontend (landing, formulario, privacidad, cross-page, responsive)
  - 4 tests Backend API (POST válido, POST inválido, GET health, GET list)
  - 4 tests cross-page (sitemap.xml, robots.txt, skip link, mobile viewport)
  - Cobertura: i18n, validación de formulario, progreso, navegación, accesibilidad, SEO
  - Fixes aplicados: progress bar (toHaveAttribute), restart flow (tracking field), privacidad h1 (scoped locator), mobile nav (main en vez de nav)
  - Servidor: Python http.server (reemplaza npx serve por estabilidad)
  - **100% pasando (47/47)** ✅

## Próximos pasos pendientes

- [ ] Completar pruebas de usabilidad y accesibilidad en navegadores/dispositivos reales (móvil, tablet, desktop).
- [ ] Investigar por qué Lighthouse en Codespaces da SEO 69 (probablemente el proxy de GitHub añade `x-robots-tag: noindex, nofollow` a URLs públicas). Verificar con dominio real.
- [ ] Implementar integración segura para recepción/escalado y estados reales de solicitudes, cuando se acuerde el alcance.
- [ ] Desarrollar panel backoffice (`uis/backoffice/`) para gestión de tickets y transportistas.
- [ ] Integración real con transportistas (UPS, FedEx, MRW, SEUR, DHL).
