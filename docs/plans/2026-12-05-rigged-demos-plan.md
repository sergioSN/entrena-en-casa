# Plan de técnica articulada y Hard Dance

[Diseño y criterios](../specs/2026-12-05-rigged-demos-design.md)

1. Capturar todas las demos v8 en Chromium y medir sus interpolaciones. Definir controles por postura y resolver articulaciones en `motion.mjs`. Actualizar la plantilla de `index.html`, `styles.css` y `tests/motion.test.mjs`.
2. Añadir Hard Dance en `music.js` y `index.html`. Verificar PCM y transiciones en `tests/music.test.mjs` y `tests/browser-smoke.mjs`.
3. Actualizar pie y caché a v9 en `index.html` y `sw.js`, documentar en `DESIGN.md` y comprobar con `tests/browser-upgrade.mjs` usando datos locales de v8. Revisar capturas y diff.
