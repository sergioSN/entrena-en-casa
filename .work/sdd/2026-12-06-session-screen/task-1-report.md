# Evidencia de pantalla activa

Base: `a1b4511f798c62cb95574e6cd3b82be0baf6ba70`. Harness:
`d496bb738c588225f47d0b56a5c4cfdc1d16feb1` (14 archivos; reglas comunes, proyecto y ship-change leídos).

| Criterio | Evidencia |
| --- | --- |
| ACC-1 | `tests/browser-screen-awake.mjs`: v19 no pidió el bloqueo al iniciar. Con la corrección, Chromium móvil lo solicita al empezar/continuar Cinta y Ejercicios sin conexión, lo libera al pausar, ocultar, terminar o salir y no reanuda al volver. |
| ACC-2 | Misma prueba: liberación por sistema, rechazo, API ausente y respuesta tardía tras pausa, sin romper el reloj. Chromium sin simulación denegó el bloqueo en este entorno y mostró el aviso en los dos modos. |
| ACC-3 | `tests/browser-upgrade.mjs`: instalación v19 real → v20, historial, peso, ajustes, plan y audio offline conservados y aviso de actualización sin interrumpir una sesión. |

61 pruebas unitarias, comprobación de sintaxis y `git diff --check` pasaron.
Pendiente de comprobación física: pantalla encendida más allá del tiempo de
apagado normal en cada modo; el navegador y el sistema pueden denegar la solicitud.

También pasó el humo completo, incluida la prueba de controles fijos de Cinta a 320/390 px, y la suite de actualización desde v1–v19.
