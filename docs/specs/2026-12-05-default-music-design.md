# Música de fondo activada por defecto

Ejercicios y Cinta comparten una preferencia local. La música espera al gesto de Empezar. El calentamiento, el descanso y la vuelta a la calma usan el instrumental suave. El ejercicio usa el estilo elegido y la voz sigue atenuando la música.

El valor histórico `music:false` podía proceder tanto del valor inicial como de una elección. Al faltar un registro que los distinga, v14 aplica el valor nuevo y conserva el estilo y el resto de ajustes. Desde v14, cambiar el interruptor de Inicio o de sesión guarda `musicExplicit:true` junto con el valor. Cambiar de estilo guarda el estilo. Un fallo de audio afecta a la sesión actual.

| ID | Criterio | Evidencia |
| --- | --- | --- |
| MUS-1 | Perfil nuevo o antiguo sin elección identificable. Música activa por defecto y silenciosa hasta Empezar. | `tests/settings.test.mjs` y humo móvil sin conexión con PCM nativo. |
| MUS-2 | Apagado explícito y estilo persisten al cambiar de modalidad y tras recargar. | `tests/settings.test.mjs` y `tests/browser-default-music.mjs`. |
| MUS-3 | Caché v14 y actualización desde v13 con historial, peso, ajustes y plan conservados. Se mantienen las fases y la atenuación de voz. | `tests/browser-upgrade.mjs`, `tests/browser-smoke.mjs` y `tests/browser-voice.mjs`. |
