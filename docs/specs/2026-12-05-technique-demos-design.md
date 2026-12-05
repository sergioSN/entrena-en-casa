# Demos de técnica y agarres

Sergio quiere leer mejor la postura de cada ejercicio, entender cómo influye la separación de los agarres y trabajar el abdomen con una plancha. La app sigue siendo estática y funciona sin red. Codex integra y verifica. La identificación de la tabla concreta requiere su marca y modelo, IAN o foto de la leyenda.

| ID | Aceptación | Evidencia |
| --- | --- | --- |
| TEC-1 | Ilustración SVG articulada de dos tonos para cada ejercicio actual, con ropa, suelo, apoyos y una indicación técnica legible. Se usan vistas frontales o de perfil según el movimiento. Las flexiones con tabla muestran ambas manos encima de los agarres y los pies apoyados. | `motion.mjs`, `tests/motion.test.mjs`, capturas de Chromium a 320 y 390 px |
| TEC-2 | Los movimientos conservan su ciclo, pausa y respeto a movimiento reducido. El texto de técnica sigue disponible para lectores de pantalla y las figuras no se anuncian cada fotograma. | `app.mjs`, humo móvil |
| TEC-3 | La guía plegada en Ajustar rutina compara anchura de hombros, manos más juntas y más separadas con esquemas relativos. Explica el trabajo conjunto de pecho, tríceps y hombros, el mayor esfuerzo habitual de tríceps en agarre estrecho y la estabilización abdominal. El manual específico manda para posiciones simétricas y agarres encajados en suelo firme. | `index.html`, referencias, humo y captura de guía |
| TEC-4 | La plancha de antebrazos estática sustituye el intervalo de rodilla y mano contrarias en Estándar superior desde 5 minutos, con o sin tabla seleccionada. Se hace sobre el suelo, respirando normalmente, con opción de rodillas. Suave permanece sin suelo. Las duraciones y el plan histórico se conservan. | `routines.mjs`, `tests/plan.test.mjs`, `tests/motion.test.mjs`, captura |
| TEC-5 | Inicio mantiene el acceso directo. Caché y pie v8. Una instalación v7 conserva peso, historial y avance de plan y puede cargar las demos y la guía sin red tras actualizar. | `sw.js`, `tests/browser-smoke.mjs`, `tests/browser-upgrade.mjs` |

Se reutilizan los fotogramas y la interfaz del reproductor con una nueva representación SVG. La plancha usa un solo fotograma sin bucle ni botón de animación. Las ayudas textuales describen la técnica. Se descartan fotos de producto y mapas de orificios por depender de la unidad. Los estudios comparan actividad electromiográfica, sin determinar compatibilidad con una tabla. [Cogley y cols.](https://pubmed.ncbi.nlm.nih.gov/16095413/) · [Youdas y cols.](https://pubmed.ncbi.nlm.nih.gov/20664364/)

## Aceptación visual

Revisar ambas fases de la flexión con tabla, una postura frontal, la plancha y el esquema de agarres. Comprobar contraste entre segmentos cercanos y lejanos y que manos, apoyos y pies se lean también en móvil.

En v9 se sustituyen las interpolaciones de articulaciones de v8 por segmentos de longitud fija, con contactos explícitos. [Auditoría, diseño y criterios RIG](2026-12-05-rigged-demos-design.md)
