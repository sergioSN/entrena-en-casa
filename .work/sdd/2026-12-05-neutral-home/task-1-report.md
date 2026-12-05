# Evidencia de v17

| ID | Resultado |
| --- | --- |
| INI-1 | `tests/browser-routes.mjs` comprueba Inicio neutro, recarga offline con preferencias, foco al entrar y volver y Atrás del navegador. |
| INI-2 | Chromium comprueba cada recorrido a 320 × 640 y 390 × 844. Empezar queda a la vista, la música y la voz son comunes y la tabla y el peso solo aparecen en Ejercicios. |
| INI-3 | El mismo test verifica resumen, dificultad temporal y restauración de la rutina libre. Abrir o volver no escribe datos. Completar la sesión desde el resumen avanza el plan y conserva los ajustes libres. |
| INI-4 | `tests/browser-upgrade.mjs` instala la v16 real y activa v17. El selector inicia neutro offline y se conservan peso, historial, plan, música y ajustes. El humo cubre reloj, voz, música, silueta, ejercicios de calistenia y estiramientos. |

[Capturas de los recorridos](recorridos-moviles.jpg) · [Diseño](../../../docs/specs/2026-12-05-neutral-home-design.md) · [Plan](../../../docs/plans/2026-12-05-neutral-home-plan.md) · [README](../../../README.md)

Gate con `npm test` (58 pruebas), `node --check`, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Revisión visual en Chromium emulado. Sin dispositivo físico.
