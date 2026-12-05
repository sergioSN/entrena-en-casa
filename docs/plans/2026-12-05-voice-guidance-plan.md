# Plan de guía por voz

[Diseño y criterios](../specs/2026-12-05-voice-guidance-design.md)

1. Definir la regresión de visibilidad y gesto en `tests/browser-smoke.mjs`. Añadir `voice.mjs` y `tests/voice.test.mjs` para selección local, frases, deduplicación y ciclo de vida.
2. Integrar controles y estados en `index.html` y `app.mjs`. Añadir ganancia en `music.js` y comprobar voz simulada junto con Web Audio nativo.
3. Subir caché y pie a v10, probar el caso v9 en `tests/browser-upgrade.mjs` y sincronizar `DESIGN.md` y `README.md`. Completar gate y revisar el diff.
