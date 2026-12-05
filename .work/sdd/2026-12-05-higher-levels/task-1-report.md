# Evidencia de v18

| ID | Resultado |
| --- | --- |
| NIV-1 | `tests/browser-levels.mjs` verifica inicio neutro, cuatro niveles en Ejercicios, Empezar completo y dificultad temporal del plan a 320 × 640 y 390 × 844. |
| NIV-2 | `tests/levels.test.mjs` verifica la matriz de niveles, zonas, duraciones, circuitos y tabla. Los dos niveles nuevos dan la misma estimación que Estándar. Se compararon 72 combinaciones legacy contra el módulo v17 con igualdad completa. |
| NIV-3 | La geometría de las nueve demos comprueba longitudes, apoyos y codos. Chromium reproduce avisos nativos sin red desde recursos Piper. Se revisaron capturas de flexiones arriba y abajo y de las progresiones de tronco y cadera. |
| NIV-4 | Chromium guarda Avanzado + B + tabla, recarga offline desde el selector neutro y verifica el resumen, los pasos de la previa y los tiempos del reloj. El plan no cambia al mirar, rechaza 90 de 120 s y avanza al completar. El guardado de la rutina libre se conserva. La actualización incluye v16 y v17 reales, y el humo cubre Cinta. |

[Capturas de Inicio y plan](niveles-movil.jpg) · [Capturas de las progresiones](progresiones-movil.jpg) · [Diseño](../../../docs/specs/2026-12-05-higher-levels-design.md)

Gate con `npm test` (61 pruebas), `node --check`, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Comprobaciones móviles con Chromium emulado, sin prueba en teléfono físico.
