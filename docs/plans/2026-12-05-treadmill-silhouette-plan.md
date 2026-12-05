# Plan de silueta en Cinta

[Diseño SIL-1 a SIL-4](../specs/2026-12-05-treadmill-silhouette-design.md)

1. Extender el rig en `motion.mjs` con ciclos de marcha y trote y probar puntos intermedios en `tests/treadmill-motion.test.mjs`.
2. Conectar las demos de Cinta al ciclo de `app.mjs`, adaptar su espacio en `styles.css` y actualizar `index.html` y `sw.js` a v15.
3. Medir el flujo móvil y tomar capturas con `tests/browser-treadmill-motion.mjs` desde `tests/browser-smoke.mjs`. Probar v14 → v15 en `tests/browser-upgrade.mjs`.
