# Project Brief: TrackFlow AI Engineering Integration

## 1. Contexto General de la Empresa

TrackFlow es una empresa de entrega de última milla y gestión de almacenes fundada en 2009, con operaciones en **Estados Unidos y España** (almacenes en Los Ángeles y Zaragoza). Cuenta con ~130 empleados y factura ~9 millones de euros anuales.
El mandato de **TrackFlow Tech** es unificar sistemas fragmentados y automatizar procesos manuales mediante sistemas inteligentes.

## 2. Foco Estratégico del Proyecto (Alcance Prioritario)

De acuerdo con la definición estratégica del proyecto (`company_choice.md`), el desarrollo se centra en la intersección de dos áreas críticas:

1. **Experiencia del Cliente:** Resolución automática de consultas repetitivas sobre estado de pedidos y devoluciones, evitando la consulta manual en documentos estáticos.
2. **Última Milla y Gestión de Transportistas:** Unificación de consultas de seguimiento entre múltiples transportistas (UPS, FedEx, MRW, SEUR, DHL y locales).

## 3. Flujo Objetivo del Agente de IA Principal

- **Entrada:** Consulta del cliente (B2C o marca B2B) con número de seguimiento.
- **Procesamiento:** El agente consulta de forma unificada el estado disponible en el sistema del transportista correspondiente.
- **Salida / Escalamiento:**
  - Si obtiene respuesta clara, informa directamente al cliente sobre el estado del envío.
  - Si no puede resolver la consulta o detecta una incidencia compleja, genera automáticamente un **ticket unificado** adjuntando la pregunta original, el número de seguimiento y el contexto consultado para que un agente humano continúe la atención (_Man-in-the-Loop_).

## 4. Estructura del Código de Producto

El código de producto se organiza siguiendo una arquitectura de monorepo con rutas bien definidas:

| Ruta              | Propósito                                                                                                    | Estado                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `uis/website/`    | Sitio web público (landing, formulario de consulta de envíos, solicitud de servicio, política de privacidad) | ✅ Implementado (3 páginas: index, form, privacy) |
| `uis/backoffice/` | Panel de administración interno (gestión de tickets, transportistas, configuración)                          | ⏳ Pendiente                                      |
| `services/`       | Backend (APIs REST/GraphQL, integración con transportistas, motor de consultas, sistema de tickets)          | ✅ API de contacto implementada (`services/api/`) |
| `agents/`         | Agentes de IA con skills reutilizables                                                                       | ⏳ En desarrollo                                  |
| `skills/`         | Habilidades específicas (tickets-escalation, etc.)                                                           | ✅ Skill inicial implementada                     |

> **Nota:** Todo el código nuevo de producto debe ubicarse estrictamente dentro de estas rutas. No se permite crear carpetas de producto en la raíz del repositorio.

## 5. Objetivos Técnicos del Monorepo

- Dotar al repositorio de memoria persistente (`memory-bank/`), reglas de comportamiento (`AGENTS.md` / `.agents/rules/`) y habilidades reutilizables (`skills/`).
- Construir integraciones limpias, documentadas y escalables bajo arquitectura Full Stack + IA.

## 6. Estado del Sitio Web Público (uis/website/)

### 6.1 Páginas Implementadas

| Página                 | Archivo            | Propósito                                                                                                 | Estado SEO                 |
| ---------------------- | ------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------- |
| Landing principal      | `index.html`       | Página de inicio bilingüe con información de TrackFlow                                                    | ✅ Optimizado              |
| Formulario de consulta | `form.html`        | Formulario para consultas de envío y soporte B2B                                                          | ✅ Optimizado              |
| Redirección (compat.)  | `application.html` | Redirect JS a `form.html`. Todos los enlaces desde `index.html` ahora apuntan directamente a `form.html`. | ✅ Mantenido como fallback |

### 6.2 Auditoría SEO Externa (Profesores)

Se recibió un análisis técnico detallado de profesores con **Lighthouse Scores: Performance 78, SEO 66**.
Problemas identificados y estado de resolución:

| #   | Problema                                                          | Impacto    | Estado                                                               |
| --- | ----------------------------------------------------------------- | ---------- | -------------------------------------------------------------------- |
| 1   | Indexación bloqueada por header `x-robots-tag: noindex, nofollow` | 🔴 Crítico | ⏳ Requiere configuración en servidor (no se resuelve solo con HTML) |
| 2   | Imágenes sobredimensionadas (116 KB el logo)                      | 🔴 Alto    | ✅ Resuelto: WebP + resize 282×88 (16.5 KB total)                    |
| 3   | Sin caché (Cache TTL: 0 ms)                                       | 🔴 Alto    | ⏳ Requiere configuración en servidor (cabeceras HTTP)               |
| 4   | CSS sin minificar (render blocking)                               | 🟡 Medio   | ✅ Minificado vía Tailwind (`npm run build`)                         |
| 5   | Contraste insuficiente (4.46:1)                                   | 🟡 Medio   | ✅ Resuelto: text-slate-600 (5.6:1)                                  |
| 6   | Imágenes sin dimensiones explícitas (CLS)                         | 🟡 Medio   | ✅ Resuelto: width/height añadidos                                   |
| 7   | Sin favicon                                                       | 🟢 Bajo    | ✅ Resuelto: favicon + apple-touch-icon                              |

### 6.3 Decisiones de UX/SEO Implementadas

- **Estrategia multilingüe:** Páginas en español (`lang="es"`) con alternativas en inglés vía hreflang. Sin detección automática de idioma por ahora (se haría cuando haya backend).
- **Meta robots:** `index.html` → `index, follow`; `form.html` y `application.html` → `noindex, follow` (son páginas de formulario, no de contenido).
- **Open Graph y Twitter Cards:** Configurados con imagen en WebP y dimensiones explícitas para previews en redes sociales.
- **Datos estructurados (JSON-LD):** Schema.org `Organization` en la landing page.

### 6.4 Pendientes Técnicos (fuera del alcance HTML/CSS/JS)

- Configurar cabeceras HTTP en el servidor para: `x-robots-tag: index, follow` en páginas públicas, y cabeceras de caché (Cache-Control).
- Decidir plataforma de hosting/despliegue para aplicar estas configuraciones.
