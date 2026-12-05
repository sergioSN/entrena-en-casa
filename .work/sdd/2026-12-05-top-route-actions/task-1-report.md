# Evidencia de v19

| ID | Resultado |
| --- | --- |
| ACC-1 | `tests/browser-top-actions.mjs` mide orden DOM/visual, controles de al menos 44 px, posición de Empezar y ausencia de duplicados a 320 × 640 y 390 × 844. |
| ACC-2 | Chromium comprueba el nombre computado de los diálogos en el árbol accesible, el foco inicial, Escape, Cerrar y retorno al acceso. En Cinta solo se muestran ajustes de voz y música. |
| ACC-3 | La prueba abre el plan y comprueba almacenamiento intacto, resumen y retorno a su acceso. Atrás activado con teclado y Atrás del navegador restauran el selector y el foco. El humo conserva el inicio y avance del plan. |
| ACC-4 | `tests/browser-upgrade.mjs` instala v18 real y recarga v19 offline sin perder peso, ajustes, plan ni historial. El humo ejercita los cuatro niveles, Cinta, audio y cronómetro. |

[Primeras pantallas sin datos personales](accesos-movil.jpg) · [Diseño](../../../docs/specs/2026-12-05-top-route-actions-design.md) · [Plan](../../../docs/plans/2026-12-05-top-route-actions-plan.md)

Gate con `npm test` (61 pruebas), sintaxis, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Pruebas móviles con Chromium, árbol de accesibilidad y teclado. Sin lector de pantalla ni Android físicos.
