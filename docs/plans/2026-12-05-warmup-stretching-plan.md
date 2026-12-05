# Plan de calentamiento y estiramientos

[Diseño EST-1 a EST-5](../specs/2026-12-05-warmup-stretching-design.md)

1. Mostrar los tiempos de las fases en `index.html`, `app.mjs` y `styles.css` desde los pasos que ya construyen los dos recorridos.
2. Integrar las guías de zona de `stretching.mjs` en un diálogo de fin y cachear el nuevo recurso en `sw.js`. Actualizar `DESIGN.md`.
3. Comprobar el flujo en `tests/browser-stretching.mjs`, integrarlo en `tests/browser-smoke.mjs` y ampliar `tests/browser-upgrade.mjs` a v12 con datos locales.
4. Ajustar la jerarquía de Cinta en `index.html`, `app.mjs` y `styles.css`. Ampliar `tests/browser-stretching.mjs` con medidas de espacio y visibilidad sin conexión y adjuntar comparación visual con v12.
