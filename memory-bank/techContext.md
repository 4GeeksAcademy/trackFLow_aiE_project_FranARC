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
