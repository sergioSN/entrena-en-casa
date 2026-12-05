# Plan de cinta

[Diseño CIN-1 a CIN-6](../specs/2026-12-05-treadmill-design.md)

1. Definir las secuencias con `treadmill.mjs` y `tests/treadmill.test.mjs`. Integrar selector de recorrido y sesión en `index.html`, `styles.css` y `app.mjs`. Añadir la etiqueta compatible en `history.mjs`.
2. Incorporar clips con `voice.mjs` y `scripts/generate-voice.py`, mantener los MP3 anteriores y actualizar `sw.js` a v12.
3. Extender humo y actualización de Chromium. Ejecutar Node, sintaxis y diff. Verificar el diálogo de tres pasos, su foco y apertura voluntaria. Registrar resultados, capturas y límites.
