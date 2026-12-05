# Entrega de v6

Estado completo. Los cambios incluyen persistencia optativa del peso, cuatro estilos de ejercicio con acompañamiento suave en las demás fases y enlace canónico para compartir.

- Rojo observado en el humo por ausencia de la casilla de peso y de «Compartir app». El reproductor v5 ignoró el estilo y las solicitudes rápidas. El humo también reprodujo una salida de audio cuyo permiso quedó pendiente.
- `npm test` pasó 37 pruebas. `node --check app.mjs`, `node --check music.js`, `node --check sw.js` y `git diff --check` pasaron.
- `tests/browser-smoke.mjs` pasó con Playwright y Chromium en emulación móvil. Usó Web Audio nativo para los cambios de fase y simuló la ocultación y el fallo de la salida. El guardado, la sustitución y el olvido del peso se probaron sin conexión. Las llamadas de compartir y portapapeles fueron simuladas.
- `tests/browser-upgrade.mjs` pasó desde cachés v1 a v5, con carga sin red, historial compatible y aviso de actualización sin recargar una sesión activa.

## Revisión propia del diff

- Estándares. Se mantienen los módulos existentes, la subruta y las reglas del harness. Sin hallazgos abiertos.
- Especificación. El selector y el consentimiento quedan plegados en Ajustar rutina. El enlace queda plegado en Ayuda. Se comprueban caché, formato de historial y alcance de los datos. El diálogo real del sistema y la escucha en altavoces físicos quedan fuera de la evidencia automatizada.
