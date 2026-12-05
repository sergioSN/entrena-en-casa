# Evidencia de v15

| Criterio | Resultado |
| --- | --- |
| SIL-1 | `tests/treadmill-motion.test.mjs` muestrea 240 poses por ciclo. Comprueba longitud de muslos y pantorrillas, sentido de flexión de la rodilla, alternancia de brazos, contacto, apoyo doble en marcha y vuelo breve en trote. En Chromium se distinguen la marcha corta, el paso más amplio y la recogida del pie en trote. |
| SIL-2 | `tests/browser-treadmill-motion.mjs` mide reloj y Pausar dentro del viewport a 320 × 640 y 390 × 844, con una tolerancia de medio píxel CSS entre cambios de paso. El botón de animación permanece reservado a Ejercicios. |
| SIL-3 | La prueba de navegador compara geometría SVG antes y después de esperar con la sesión pausada, oculta, terminada o con el diálogo de salida abierto. El sitio respeta movimiento reducido incluso después de activar la animación de Ejercicios manualmente. |
| SIL-4 | El humo y la actualización ejecutan sesiones y comprueban la silueta y los recursos de audio sin red. La prueba v14 → v15 conserva peso, historial, plan y preferencias, incluido el apagado explícito de música y el estilo. |

[Sesión móvil en Chromium](sesion-movil.jpg) · [Fotogramas capturados](ciclos.jpg) · [Diseño](../../../docs/specs/2026-12-05-treadmill-silhouette-design.md) · [Plan](../../../docs/plans/2026-12-05-treadmill-silhouette-plan.md)

Gate con `npm test` (57 pruebas), `node --check` en JavaScript modificado, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Revisión propia frente a reglas de repo y criterios. Las capturas son de la app en Chromium con emulación móvil. No hubo prueba física.
