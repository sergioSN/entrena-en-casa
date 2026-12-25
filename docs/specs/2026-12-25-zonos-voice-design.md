# Mejora de la guía por voz con ZONOS3

**Estado: propuesta pendiente de implementación y validación.** 25 de diciembre de 2026.
[Plan de trabajo](../plans/2026-12-25-zonos-voice-plan.md) · [Contrato actual de voz](2026-12-05-saved-settings-voice-design.md) · [Procedencia de los clips actuales](../../voice-audio/README.md).

## Problema y objetivo

Mejorar la naturalidad, claridad y energía de la voz de entrenador en español de España, sin perjudicar la sincronización de las instrucciones ni la compatibilidad móvil. La app actual ya empaqueta 42 instrucciones MP3 de Piper (Davefx), mono a 22.050 Hz y 32 kb/s; su documentación registra 693.797 bytes en el lote. `voice.mjs` define cada consigna e identificador, `scripts/generate-voice.py` genera los MP3 y `sw.js` precarga todos ellos. No hay un problema de dependencias de síntesis en el móvil que justifique introducir un servicio remoto.

## Opciones y factibilidad

| Candidato | Uso previsto y límite |
| --- | --- |
| [ZONOS3-Small-nvfp4 (MLX)](https://huggingface.co/mlx-community/ZONOS3-Small-nvfp4) | Opción solicitada: variante para Apple Silicon de ~40,4 GB; la ficha describe un pico de ~41–44 GB de RAM en M4 Pro con 64 GB. No es ejecutable en el entorno Linux de prueba actual y no se incorporará a la PWA. |
| [ZONOS3-Small oficial](https://huggingface.co/Zyphra/ZONOS3-Small) | Evaluar en una máquina compatible y autorizada, únicamente para renderizar lotes. La variante NVFP4 de referencia requiere hardware GPU de alto rendimiento. |
| [ZONOS3-Mini](https://huggingface.co/Zyphra/ZONOS3-Mini) y [GGUF](https://huggingface.co/ggml-org/ZONOS3-Mini-GGUF) | Candidato más ligero para una prueba CPU local, si el motor, espacio y descarga están disponibles. No se ha ejecutado ni comparado aún. |
| Piper/Davefx actual | Línea base y alternativa probada: mantener hasta aprobar una sustitución completa. |

En la [demo oficial Small](https://huggingface.co/spaces/Zyphra/ZONOS3-Small) se generó una muestra de entrenamiento con Rodrigo (~9 s), además de una muestra infantil con Ximena (~9 s). No pudieron exportarse ni evaluarse auditivamente. No se conocen la calidad, el acento ni la idoneidad reales de esos resultados; no son clips candidatos para publicar. La prueba de descarga de Mini tampoco llegó a completarse. Las fichas de pesos Small/Mini declaran Apache 2.0 y sus requisitos dependen de la variante. Verificar de forma separada la licencia de cada voz de referencia y del audio de salida. Usar voz sintética o referencias con consentimiento y derechos verificables; no clonar voces de menores ni de terceros, ni subir datos reales de entrenamiento.

## Diseño propuesto

- Generar fuera del navegador a partir del inventario de `clipForStep`, `describeStep` y `extraClips` de `voice.mjs`, recorriendo todos los circuitos y modos de Cinta como hace el generador actual. No copiar a mano un catálogo paralelo ni cambiar el texto de las instrucciones, unidades, pausas, respiración o avisos sobre los controles físicos de la cinta.
- Añadir un adaptador de renderizado para el modelo elegido al generador (desarrollo únicamente), reutilizable por otros proyectos si se puede separar el núcleo sin alterar sus textos. No instalar pesos, API, GPU, sintetizador ni credenciales en la PWA; no introducir dependencias de ejecución, micrófono, cuentas, peticiones externas ni gasto recurrente. Usar solo texto fijo. No contratar GPU/API ni activar gasto sin autorización expresa.
- Primera prueba con cuatro consignas reales: `warm`, `squat`, `rest` y `cinta-finish`. Comparar con Piper a igual volumen, ritmo claro y motivador, sin efectos, risas ni palabras añadidas. Para el piloto, escribir en un directorio temporal; conservar íntegro el lote vigente.
- Una vez aprobada la voz, renderizar el lote completo con semilla y ajustes fijados cuando el motor los admita. Normalizar nivel y recortar silencios excesivos sin cortar sílabas ni alterar la prosodia; codificar MP3 mono, 22.050 Hz, 32 kb/s salvo modificación justificada con pruebas de calidad, tamaño y compatibilidad.
- Crear un manifiesto de procedencia por clip: identificador, texto exacto y su SHA-256, idioma y perfil de voz, modelo/variante/revisión, motor/versión, configuración/semilla y licencia; duración, tamaño y SHA-256 del MP3 final. Distinguir resultados efectivamente reproducibles de parámetros que el motor no permita fijar.
- Mantener `voice.mjs`, sus rutas relativas, la cancelación, el temporizador y su contrato de atenuación; con misma lista de clips no hace falta una nueva interfaz. El primer acceso desde GitHub Pages debe almacenar el lote entero antes de activar la nueva versión. Si algún clip falta o no pasa la revisión, rechazar el lote (conservar el conjunto Piper coherente), sin síntesis de navegador como sustituto silencioso.

## Criterios de aceptación para la futura implementación

| ID | Criterio | Evidencia |
| --- | --- | --- |
| ZV-1 | Calidad: todas las frases se reconocen palabra por palabra, con español de España natural, pronunciación clara y ritmo motivador. No hay sílabas truncadas, errores, ruido o palabras inventadas. | Comparación de los cuatro clips y escucha humana de las 42 consignas; ASR de apoyo, no sustituto de la escucha; informe antes/después. |
| ZV-2 | Cobertura y procedencia: 42 identificadores vigentes exactos, sin archivos extras ni ausentes; manifest con hashes verificados, modelo y voz licenciados, comando reproducible, métricas por clip y lote. | `tests/voice.test.mjs`, validación de manifiesto y FFmpeg/ffprobe; descodificación de todos los archivos. |
| ZV-3 | Timing: duración menor al límite de 14 s de `createVoice` y al tiempo realmente disponible antes del cambio de paso; sin silencios innecesarios ni clipping. Sesiones de 5/15/30 min conservan temporizador, cuenta atrás, descansos, calentamiento y vuelta a la calma. | Comparar duración y pico de cada clip; casos temporales en pruebas Node y Chromium para Ejercicios, Plan y Cinta; registrar desviaciones y no alargar fases para acomodar voz. |
| ZV-4 | Solo una locución activa: inicia únicamente sobre Empezar o Probar voz, también sin música; Repetir indicación funciona, Pausar/Saltar paso/Salir/ocultación cancelan, ni peticiones tardías ni voces superpuestas. Atenúa música y recupera su nivel al finalizar/cancelar; guarda la preferencia. | `tests/voice.test.mjs`, `tests/browser-voice.mjs`, `tests/browser-treadmill.mjs` y `tests/browser-smoke.mjs` (320 y 390 px), escucha con música activada y desactivada. |
| ZV-5 | Sin red: mismos identificadores y rutas relativas, recarga offline tras precaché completo, sin solicitudes de inferencia externas ni cambios del historial/peso/ajustes. | `tests/browser-smoke.mjs`, `tests/browser-upgrade.mjs` ampliada para la versión vigente→candidata, pruebas móvil y escritorio. No considerar comprobado en teléfono real hasta escucharlo allí. |
| ZV-6 | Huella y reversibilidad: registrar el peso total actual y candidato; conservar el presupuesto vigente o justificar y aprobar el cambio con evidencia. Reversión con versión de caché nueva y pie coherente, sin borrar datos locales. | Informe de tamaños, prueba de actualización y de restauración del lote Piper; no desplegar hasta aprobación y gate local/Cloud. |

## Decisiones pendientes

El responsable del proyecto decide la voz tras escuchar el piloto y valorar las condiciones de generación. Small solo en hardware compatible/autorizado; evaluar Mini si puede ejecutarse sin gasto. Si ninguna opción puede producir archivos descargables, consistentes y con derechos claros, mantener Piper. No asumir que una muestra en una demo constituye un lote válido, ni que soporte de idioma garantiza el acento. Este documento no modifica el comportamiento actual ni autoriza gastos o publicación.
