# Plan de demos de técnica

[Diseño y criterios](../specs/2026-12-05-technique-demos-design.md)

1. Añadir las comprobaciones de duración y plancha a `tests/plan.test.mjs` y `tests/motion.test.mjs`. Revisar posturas y redibujar la figura en `motion.mjs`, con la plantilla compartida en `index.html`, los estilos en `styles.css` y el ciclo de vista en `app.mjs`. Integrar la plancha en `routines.mjs`.
2. Añadir la guía en Ajustar rutina en `index.html` y documentar en `DESIGN.md`, `README.md` y especificaciones enlazadas. Actualizar caché y pie a v8. Ampliar el humo, probar la actualización en `tests/browser-upgrade.mjs` y capturar ejemplos a 320 y 390 px.

Se entrega un paquete completo compatible con los datos existentes. Gate con Node, sintaxis, Chromium móvil y revisión del diff.
