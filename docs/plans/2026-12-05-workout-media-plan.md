# Plan: guías animadas y música

[Especificación y criterios MEDIA](../specs/2026-12-05-workout-media-design.md).

1. Dot: poses y render SVG en `motion.mjs`; verificar todas las rutinas en `tests/motion.test.mjs`, integrar en `app.mjs`, `index.html` y `styles.css`.
2. Música: módulo aislado `music.js` y pruebas, sin modificar la aplicación. Dot integra los controles y el ciclo de vida del audio en la sesión.
3. Dot: actualizar caché en `sw.js`, documentación y `tests/browser-smoke.mjs`; comprobar en una subruta, móvil y sin conexión antes de publicar.

## Ampliación: progreso local

[Especificación HIST](../specs/2026-12-05-workout-history-design.md). Historial aislado en `history.mjs` y pruebas; Dot ajusta `timer.mjs` para contabilizar solo el tiempo transcurrido, integra el gráfico y la estimación en la sesión y verifica recarga/borrado sin red. Sin telemetría ni almacenamiento del peso.
