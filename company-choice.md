# TrackFlow enterprise.

## 1. Why I choose TrackFlow

Elijo TrackFlow porque es una empresa de logística de última milla con operaciones reales en dos países (Estados Unidos y España), lo que añade una complejidad técnica interesante: dos almacenes (Los Ángeles y Zaragoza), dos idiomas y 8 transportistas distintos que integrar. El sector del e-commerce depende completamente de que la logística funcione, y TrackFlow resuelve ese problema para sus marcas cliente. Además, el briefing describe problemas muy concretos y medibles — 15 agentes humanos respondiendo consultas repetitivas, un seguimiento de paquetes que se hace portal por portal, un 18-25% de devoluciones gestionadas manualmente — que son candidatos perfectos para automatización con IA.

## 2. Chosen departments

Elijo **Experiencia del Cliente** y **Última Milla y Gestión de Transportistas**. Sus problemas están conectados: los clientes quieren saber dónde está su pedido y los equipos necesitan consultar el estado entre distintos transportistas.

**Experiencia del Cliente** (Valentina Cruz, 15 agentes) es el departamento que recibe el 80% de consultas repetitivas que podrían automatizarse: seguimiento de envíos, estado de devoluciones, preguntas frecuentes. Hoy se responden manualmente consultando documentos de Word en Google Drive, sin sistema de tickets unificado ni cobertura fuera del horario laboral.

**Última Milla y Gestión de Transportistas** (Carlos Vega, 6 coordinadores) es donde se concentra la fragmentación técnica del negocio: 8 transportistas con APIs distintas (UPS, FedEx, DHL, MRW, SEUR, más dos locales), asignación manual de transportistas y seguimiento portal por portal sin datos históricos de rendimiento.

## My AI Agent Idea

El agente recibiría una consulta de un cliente (B2C o marca B2B) con un número de seguimiento.

**Información que necesita:**

- Número de seguimiento (tracking number)
- Transportista asociado al envío
- Acceso a la API unificada que consulta el estado real en el sistema del transportista correspondiente
- Idioma del cliente para responder en su mismo idioma (español o inglés)

**Qué produce o activa:**

1. Si el estado del envío es claro (`IN_TRANSIT`, `DELIVERED`, `OUT_FOR_DELIVERY`), responde directamente al cliente con los datos actualizados.
2. Si detecta una incidencia (`LOST`, `DELAYED_CRITICAL`, `ADDRESS_ERROR`) o el cliente expresa frustración, genera automáticamente un ticket estructurado (`skills/tickets-escalation`) con la pregunta original, el número de seguimiento y el payload del transportista, asignando el equipo correspondiente (Customer_Experience_LA o Customer_Experience_ZGZ) según el país de destino.
