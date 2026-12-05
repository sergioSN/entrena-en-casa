# Plan de peso recordado y música por fases

[Diseño y criterios](../specs/2026-12-05-weight-and-music-design.md)

1. Ampliar el humo y añadir el control de peso local en `index.html` y `app.mjs`.
2. Ampliar `tests/music.test.mjs` y el humo. Añadir las composiciones a `music.js` y sincronizar el audio con el paso en `app.mjs`. Poner la selección en `index.html` con estilos en `styles.css`.
3. Subir a v6 en `sw.js` e `index.html`. Extender `tests/browser-upgrade.mjs` a v5 y sincronizar `DESIGN.md`, `README.md` y las especificaciones de medios, progreso e Inicio.
4. Añadir «Compartir app» a Ayuda e instalación en `index.html`, `app.mjs` y `styles.css`. Probar Web Share, cancelación y copia alternativa en `tests/browser-smoke.mjs`.

El historial y el plan conservan su esquema y clave. El service worker publica los recursos como un paquete. Gate con pruebas Node, sintaxis, humo móvil y actualización offline desde subruta.
