# Evidencia de v13

| Criterio | Evidencia |
| --- | --- |
| EST-1 | `tests/browser-stretching.mjs` comprueba las tres duraciones en ambos recorridos, los nombres de las fases en sesión y Empezar sobre el pliegue a 320 × 640 y 390 × 844. Los constructores y el reloj conservan sus tiempos. |
| EST-2 | La prueba recorre cuerpo completo, piernas, superior y Cinta. Verifica las dos posturas de cada guía y que Estirar no aparezca durante la sesión, al salir antes o al saltar la vuelta a la calma. El aviso de Cinta se ve al terminar y dentro de la guía. |
| EST-3 | El humo prueba Enter, Escape, Cerrar, foco y omisión. Compara todo el almacenamiento local antes y después de abrir y cerrar. La prueba de actualización abre la guía mientras suena el aviso local de fin y verifica que se cancela, sin solicitar audio nuevo. |
| EST-4 | `tests/browser-upgrade.mjs` instala v12 desde el commit real bajo la subruta de GitHub Pages, actualiza mediante service worker y recarga sin red. Compara peso, ajustes, plan e historial de Ejercicios y Cinta. Reproduce clips locales y abre la guía desde caché. |
| EST-5 | El humo sin conexión mide al menos 12 px de separación entre filas, los objetivos táctiles por encima de 44 px, Empezar y Pausar completos, el aviso visible y el orden de tabulación de las acciones. La comparación visual usa v12 real y v13 a 320 × 640 y 390 × 844. |

[Comparativa v12 y v13](comparativa-ux.jpg) · [Capturas móviles](capturas-moviles.jpg) · [Diseño](../../../docs/specs/2026-12-05-warmup-stretching-design.md) · [Plan](../../../docs/plans/2026-12-05-warmup-stretching-plan.md)

Comandos del gate: `npm test` (55 pruebas), `node --check` en módulos y pruebas modificados, `node tests/browser-smoke.mjs`, `node tests/browser-upgrade.mjs` y `git diff --check`. Chromium se ejecutó con Playwright a tamaños móviles. La revisión visual a 320 px motivó compactar el diálogo para mantener el aviso y el cierre a la vista. La verificación cubre software y emulación, sin una cinta ni un teléfono físicos. La revisión propia de alcance y estándares no encontró bloqueos en el diff final.
