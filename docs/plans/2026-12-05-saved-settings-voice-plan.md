# Plan de guardado y voz incluida

[Contratos AJ, VO y PWA](../specs/2026-12-05-saved-settings-voice-design.md)

1. Añadir guardado versionado en `settings.mjs` y conectar controles de Inicio y peso en `app.mjs` e `index.html`.
2. Sustituir síntesis del navegador en `voice.mjs` por clips. Fijar el modelo, generar mediante `scripts/generate-voice.py` y añadir precaché y versión en `sw.js`.
3. Ejecutar pruebas Node, humo móvil con reproducción de archivos y actualización real v10→v11. Revisar diff y documentar límites.
