# Evidencia de v12

| Criterio | Resultado |
| --- | --- |
| CIN-1 | Chromium comprobó los dos recorridos, un único selector de minutos y un único Empezar visible a 320 × 640 y 390 × 844. |
| CIN-2 | Node comprobó las seis secuencias y el reloj exacto. |
| CIN-3 | Chromium reprodujo los MP3 sin voces del sistema ni música, con la red desactivada. Comprobó calentamiento, trote, recuperación, vuelta a la calma, fin, pausa al ocultar y salida. El humo general verificó también Hard Dance por Web Audio. |
| CIN-4 | Node comprobó el esquema v1. Chromium comprobó que iniciar, pausar, terminar y salir de Cinta conserva las elecciones habituales, los ajustes, el histórico anterior, el plan y el peso. Cinta registra el tiempo transcurrido y ninguna estimación calórica. |
| CIN-5 | Chromium instaló la revisión v11 real y activó el service worker v12. Comprobó recarga offline, persistencia local, los seis nuevos clips en caché y reproducción de calentamiento y marcha. Los MP3 anteriores conservan su contenido. |
| CIN-6 | Chromium comprobó apertura voluntaria y silenciosa, tres pasos, Enter, Escape, cierre mediante botón, retorno de foco y conservación de las selecciones. |

[Capturas de ambos recorridos y de la guía](capturas-moviles.jpg) · [Diseño](../../../docs/specs/2026-12-05-treadmill-design.md) · [Plan](../../../docs/plans/2026-12-05-treadmill-plan.md)

Pasaron `npm test` (55 pruebas), `node --check` en los módulos y pruebas de navegador modificados, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Las pruebas de navegador usaron Chromium con Playwright. La comprobación es de software y emulación móvil, sin una cinta ni un teléfono físicos.
