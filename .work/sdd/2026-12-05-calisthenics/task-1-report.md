# Evidencia de v16

| ID | Resultado |
| --- | --- |
| CAL-1 | `tests/routines.test.mjs` recorre zonas, niveles, variantes y duraciones. Comprueba tiempos, descanso, calentamiento y vuelta a la calma y final de 1/2/3 bloques distintos de abdomen. |
| CAL-2 | `tests/browser-calisthenics.mjs` verifica que la previa coincide con la sesión, que B persiste al recargar y que preparar el plan A conserva B. Pruebas en Chromium a 320 × 640 y 390 × 844. |
| CAL-3 | `tests/motion.test.mjs` comprueba longitudes y contactos intermedios. La revisión visual corrigió la altura de la rodilla en la transición del burpee y la proyección del apoyo en la plancha lateral. Chromium decodifica y reproduce los seis clips nuevos con la red desactivada. El generador Piper comprobó los hashes del modelo y la configuración. |
| CAL-4 | `tests/browser-upgrade.mjs` instala la v15 real y activa v16. Verifica peso, historial, plan, estilo y preferencias, más recursos offline. El smoke sigue comprobando tiempo, silueta, voz y música de Cinta. |

[Capturas de técnica](tecnica-movil.jpg) · [Pantallas de sesión](sesiones-moviles.jpg) · [Diseño](../../../docs/specs/2026-12-05-calisthenics-design.md) · [Plan](../../../docs/plans/2026-12-05-calisthenics-plan.md)

Gate con `npm test` (58 pruebas), `node --check`, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Capturas de Chromium en emulación móvil. No hubo prueba en teléfono físico ni de ejecución corporal.
