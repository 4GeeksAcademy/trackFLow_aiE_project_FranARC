# Plan de implementación: landing page y formulario de TrackFlow

## 1. Propósito

Construir una web pública profesional y bilingüe para TrackFlow que explique la propuesta de valor vinculada a **Experiencia del Cliente** y **Última Milla y Gestión de Transportistas**, y permita a destinatarios y marcas recorrer una experiencia de solicitud de ayuda adecuada a su caso.

Esta primera entrega será un **prototipo frontend**: validará la información en el navegador, pero no enviará ni registrará solicitudes, no consultará transportistas y no mostrará estados operativos reales.

## 2. Alcance de producto acordado

### Audiencias y rutas

La experiencia distinguirá:

1. **Destinatarios (B2C):** consulta o solicitud de ayuda relacionada con un envío.
2. **Marcas (B2B) — cliente actual:** solicitud de soporte operativo.
3. **Marcas (B2B) — posible cliente:** contacto comercial.

La landing presentará las rutas y dirigirá a una página de formulario. El formulario podrá adaptar campos y pasos según la audiencia y el motivo seleccionados.

### Campos previstos

**B2C — destinatario**

- Nombre.
- Email.
- Número de seguimiento.
- Motivo de la consulta.
- Descripción del problema.

**B2B — cliente actual**

- Nombre y email laboral.
- Empresa.
- Categoría y descripción de la consulta.
- Número de seguimiento únicamente si la consulta se refiere a un envío.
- No solicitar identificador de cuenta mientras no se confirme que existe uno.

**B2B — contacto comercial**

- Nombre, email laboral y empresa.
- País de operación.
- Necesidad/servicio de interés y mensaje.
- No pedir volumen mensual en esta versión.

Los campos exactos obligatorios/opcionales y las opciones de motivo se deben cerrar antes de completar el formulario. Se pedirá únicamente la información necesaria para cada ruta.

## 3. Estructura de páginas

### `index.html` — landing

- Metadatos básicos SEO y lenguaje del documento.
- Encabezado con logo principal, navegación, selector de idioma `ES | EN` y CTA de ayuda.
- Hero que describa con claridad el problema que resuelve TrackFlow y su valor para destinatarios y marcas.
- Secciones breves de beneficios relacionados con seguimiento unificado, atención al cliente y escalado a personal humano.
- Accesos diferenciados a ayuda B2C, soporte para clientes B2B y contacto comercial.
- Pie de página con enlaces y datos de contacto solo si se confirman como publicables.
- Datos estructurados Schema.org solo con información empresarial verificada.

### `form.html` — formulario

- Encabezado accesible con enlace de regreso y selector de idioma.
- Selección inicial de audiencia/tipo de solicitud cuando el usuario no venga desde una CTA contextual.
- Pasos adaptados a la ruta seleccionada.
- Indicador de progreso que refleje pasos reales, no una animación ornamental.
- Resumen de revisión si resulta útil en el flujo final.
- Aviso visible de que es una demostración y que no transmite datos.
- Mensaje final exacto en español: **“Formulario validado en esta demostración. No se ha enviado ni registrado tu solicitud.”** Debe traducirse fielmente al inglés.

## 4. Identidad visual y recursos

Recursos disponibles en `assets/`:

- `logoPral.png`
- `logoCli.png`
- `logoMilla.png`

Antes de diseñar, inspeccionar proporciones, transparencia, resolución y legibilidad de los PNG. Proponer el uso de cada logo, una paleta de colores y tipografía, y validar la dirección visual antes de consolidarla. No modificar los logos originales.

## 5. Tecnología y organización

- Usar **Tailwind CSS con compilación**, evitando el CDN.
- Mantener HTML, JavaScript y estilos fuente organizados y sencillos.
- Definir scripts locales para compilar y observar cambios; documentar cómo instalar dependencias y ejecutar el build.
- No introducir backend en esta fase. Dejar las futuras necesidades de API, persistencia y estados reales fuera del alcance implementado.
- Evitar CSS manual salvo necesidad justificada y documentada.
- No añadir dependencias aparte de las necesarias para Tailwind sin motivo claro.

## 6. Comportamiento y validación

- Validar cada paso antes de permitir avanzar y validar el formulario completo al finalizar.
- Usar restricciones nativas HTML (por ejemplo, `required`, tipos de input y límites) complementadas por JavaScript.
- Validar formato de email y reglas de seguimiento solo cuando el formato haya sido definido; no inventar formatos de transportistas.
- Mostrar errores concretos, junto al campo y en un resumen accesible cuando haya varios.
- Asociar ayuda/errores con el campo correspondiente y llevar el foco a un destino útil al fallar la validación o cambiar de paso.
- Mostrar condicionalmente el campo de seguimiento cuando la consulta trate de un envío y marcarlo obligatorio solo en ese caso.
- Permitir limpiar el formulario; solicitar confirmación antes de descartar datos ya introducidos.
- Informar de éxito de validación local, no de recepción, resolución o seguimiento real.
- No persistir datos en localStorage, cookies ni servicios externos.

## 7. Accesibilidad y semántica

Objetivo: diseñar y verificar con referencia a **WCAG 2.2 AA**, evitando afirmar conformidad formal sin auditoría completa.

- Mobile-first y responsive para móvil, tablet y escritorio.
- Usar landmarks y elementos semánticos (`header`, `nav`, `main`, `section`, `form`, `fieldset`, `legend`, `footer`) con jerarquía lógica.
- Etiquetas visibles enlazadas a todos los controles; placeholders no sustituyen etiquetas.
- Preferir elementos HTML nativos y añadir ARIA únicamente cuando no baste la semántica nativa.
- Teclado completo, orden de foco lógico y foco visible.
- Contraste suficiente; no comunicar estado solo mediante color.
- Errores y cambios de pasos anunciados de forma no intrusiva con regiones live adecuadas.
- Mantener idioma correcto (`lang`) para cada versión y para fragmentos en otro idioma.
- Texto alternativo apropiado para logos: describirlos cuando aporten información; usar alt vacío si son redundantes/decorativos junto a texto equivalente.

## 8. Idiomas y SEO

- Versiones completas en español e inglés, con español por defecto.
- Selector visible y comprensible con enlaces a la versión equivalente.
- Evitar traducciones parciales; incluir títulos, navegación, etiquetas, errores, ayuda, estados y confirmación.
- Añadir título y descripción únicos por página/idioma.
- Usar Schema.org para la empresa únicamente con información confirmada en las fuentes del proyecto y permitida para publicación.
- No inventar direcciones, teléfono, redes sociales, horarios, políticas o claims cuantitativos.

## 9. Privacidad y tratamiento de datos

No se dispone de política de privacidad aprobada. Para esta demo:

- Mostrar aviso informativo de que no se envían ni registran los datos.
- No añadir checkbox de consentimiento ficticio ni afirmar una base legal.
- No transmitir, almacenar ni persistir los valores.
- Antes de habilitar un backend, confirmar finalidad, datos mínimos, retención, responsables, política/enlace y texto de consentimiento/aviso con las personas responsables.

## 10. Fases de implementación

1. **Revisión previa:** inspeccionar logos, estructura del directorio y estado de Git; no sobrescribir cambios preexistentes.
2. **Cerrar decisiones de contenido:** revisar campos, motivos, obligatoriedad y traducciones; validar propuesta visual.
3. **Configurar Tailwind:** preparar estructura de fuentes/salida, dependencias y scripts de build/watch.
4. **Construir landing:** estructura semántica, contenido ES/EN, navegación, CTA y SEO.
5. **Construir formulario:** rutas B2C/B2B, pasos adaptativos, progreso real, validación, errores, reset protegido y confirmación demo.
6. **Aplicar diseño adaptable:** componentes/utilidades Tailwind, estados interactivos, logos y revisión en distintos anchos.
7. **Verificar:** build limpio, enlaces, validaciones, navegación por teclado, idioma, mensajes y tamaños responsive.
8. **Documentar:** instrucciones de instalación/ejecución, limitaciones de la demo y próximos pasos para backend.

## 11. Criterios de aceptación

- Ambas páginas cargan y los enlaces entre ellas funcionan.
- El usuario puede elegir la ruta B2C, B2B soporte o B2B comercial y ve solo los campos pertinentes.
- Los pasos no avanzan si sus campos requeridos no son válidos; los errores explican cómo corregirlos.
- El campo de seguimiento es condicional en soporte B2B.
- El progreso representa pasos reales y los cambios son accesibles.
- El botón de limpiar protege contra pérdida accidental de datos.
- La confirmación declara explícitamente que no se envió ni registró la solicitud.
- No hay llamadas de red ni almacenamiento persistente de datos del formulario.
- Las dos páginas tienen versiones ES/EN completas y español por defecto.
- El build de Tailwind puede ejecutarse con instrucciones documentadas.
- La interfaz tiene landmarks semánticos, etiquetas, foco visible, manejo de errores accesible y diseño mobile-first.
- SEO y Schema.org no incluyen datos inventados.
- No se modifican `BRIEFING.md` ni otros documentos de contexto como parte de la tarea del sitio.

## 12. Pendientes y dependencias

1. **Propuesta de identidad visual:** revisar los tres PNG y aprobar paleta, tipografía y asignación de logos antes de cerrar el estilo.
2. **Opciones de motivo:** definir categorías concretas para destinatarios y soporte B2B; evitar motivos inventados que impliquen políticas o servicios no confirmados.
3. **Reglas exactas de campos:** confirmar qué campos serán obligatorios por cada ruta y si el país B2B será selector con países predefinidos más “Otro”.
4. **Contenido bilingüe:** validar el copy final y traducciones al inglés.
5. **Datos de contacto/empresa publicables:** confirmar los datos permitidos para el footer y Schema.org; omitir mientras no se confirmen.
6. **Privacidad:** política, finalidad y retención pendientes antes de cualquier recepción real.
7. **Tailwind:** confirmar versión/build elegidos y política de versionado de dependencias/artefactos compilados según las convenciones del repositorio.

## 13. Recomendaciones para la futura integración

- Añadir backend solo cuando estén definidos endpoint, esquema, controles de abuso, validación servidor, privacidad y manejo de errores.
- No incluir credenciales de transportistas en el navegador; las integraciones deben quedar en servidor.
- Determinar cómo se resolverá el tracking entre transportistas sin asumir un formato único de número.
- Definir estados reales de solicitud, confirmación verificable, identificador/canal de seguimiento y proceso de escalado humano.
- Añadir pruebas automatizadas de validación y pruebas de accesibilidad en el flujo completo cuando exista infraestructura para ellas.
