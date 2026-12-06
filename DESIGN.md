# Diseño de Entrena en casa

- **Flujo corto:** elegir Ejercicios o Cinta, ajustar las opciones del recorrido y empezar. La tabla, la música, la voz, el peso y la vista previa quedan en «Ajustar rutina» según el recorrido. La ruta de salida no borra el progreso hasta confirmar. Cada paso enseña qué hacer, una adaptación y lo que viene después.
- **Color:** azul cobalto para la acción principal y los estados activos; texto azul tinta, fondo claro y contornos. Iconos de trazo uniforme con etiquetas. El texto y el estado de selección tienen etiqueta y borde, no solo color.
- **Móvil:** una columna que crece hasta 560 px; empezar sin desplazarse a 320 y 390 px de ancho. Controles de 46 px o más, texto de sistema, foco visible, teclado y etiquetas nativas. El reloj no se anuncia cada segundo; se anuncia el cambio de paso.
- **Ritmo:** no hay objetivos de repeticiones ni obligación de acabar. Pausar o saltar está siempre disponible. Al ocultar la web el reloj se pausa para que no se pierdan pasos. No se reproduce sonido salvo que se active la música; no se usa vibración.
- **Sin aparatos obligatorios:** Suave evita el suelo y ofrece apoyos estables. Estándar permite la variante de tabla si sus agarres están bien sujetos y su manual lo permite. Sin tabla, la alternativa de empuje es pared o encimera fija.

## Demostraciones, música y progreso

- [Medios durante la sesión](docs/specs/2026-12-05-workout-media-design.md): dibujos SVG con aparatos cuando proceda, texto siempre visible, pausa independiente y preferencia de movimiento reducido. La música instrumental no se inicia sin permiso y comparte el estado del temporizador.
- [Progreso local](docs/specs/2026-12-05-workout-history-design.md): minutos del temporizador y hasta siete días de barras con cifras legibles. Las kcal requieren peso opcional y no miden el esfuerzo. Los datos se borran desde «Mi progreso»; no se guardan en la nube.
- El service worker activa cada paquete completo sin recargar una rutina abierta. En Inicio se muestra el aviso de actualización cuando procede. [Actualización y ejemplo visible](docs/specs/2026-12-05-workout-update-design.md).

## Plan y zonas

[Diseño y criterios de aceptación](docs/specs/2026-12-05-training-plan-design.md). La rutina libre no cambia el avance del plan. Ver próxima sesión abre el resumen del plan y permite adaptar la dificultad antes de empezar. El plan funciona a ritmo propio.

## Inicio por recorridos

El selector aparece sin una elección activa. La vista de Ejercicios ofrece zona y dificultad. Cinta ofrece ritmo. Ambos comparten duración, Empezar y ajustes de audio. [Diseño, pruebas y aceptación](docs/specs/2026-12-05-neutral-home-design.md).

## Peso, música por fases y enlace para compartir

El peso puede recordarse solo en este navegador y olvidarse desde «Ajustar rutina». La música está activada por defecto en Ejercicios y Cinta y suena al pulsar Empezar. La elección y el estilo se recuerdan localmente. [Preferencia de música](docs/specs/2026-12-05-default-music-design.md) El icono «Compartir app» está en la cabecera de Inicio y ofrece el enlace canónico mediante el diálogo del dispositivo o el portapapeles. Si falla la copia, Inicio muestra el enlace seleccionado. [Diseño y criterios](docs/specs/2026-12-05-weight-and-music-design.md)

## Técnica y agarres

Las demos usan una figura vectorial articulada con ropa y apoyos reconocibles. Cada figura incluye una indicación técnica junto con las instrucciones del ejercicio. En «Ajustar rutina», la guía plegada compara la posición de las manos con la anchura de los hombros. La plancha de antebrazos aparece en Estándar de Brazos, pecho y abdomen, con una postura fija en el suelo. [Diseño y criterios](docs/specs/2026-12-05-technique-demos-design.md)

## Articulaciones y Hard Dance

Las demos calculan las articulaciones entre fotogramas para conservar las proporciones y los apoyos. Los movimientos que flexionan la rodilla se muestran de perfil cuando ese plano se lee mejor. Hard Dance añade una opción de 150 BPM para los intervalos de ejercicio. [Diseño y criterios](docs/specs/2026-12-05-rigged-demos-design.md)

## Guía por voz

«Ajustar rutina» ofrece la guía opcional y prueba la voz del dispositivo al activarla. Cada fase tiene una indicación breve en español. El usuario puede reescuchar el paso con el reloj en marcha. La locución usa una voz local y atenúa la música mientras se reproduce. [Diseño y criterios](docs/specs/2026-12-05-voice-guidance-design.md)

## Ajustes guardados y voz incluida

En v11, «Guardar ajustes» conserva la rutina habitual en el navegador. El peso se guarda por separado, solo al activar su opción. La guía viene encendida y usa MP3 en español incluidos en la caché. «Probar voz» reproduce una muestra a petición. [Diseño y pruebas](docs/specs/2026-12-05-saved-settings-voice-design.md)

## Ejercicios, Cinta y la guía de Inicio

Dos entradas en Inicio comparten duración y Empezar. Cinta ofrece caminar o alternar caminar y trotar y conserva aparte las selecciones de Ejercicios. «Cómo funciona» es una guía opcional de tres pasos. [Criterios y referencias](docs/specs/2026-12-05-treadmill-design.md)

## Calentamiento y estiramientos

Inicio muestra la duración de los tramos suaves integrados. Tras completar la vuelta a la calma se puede abrir una guía opcional por zona o para después de la cinta. La guía es de lectura, con tiempos orientativos y sin registro adicional. [Diseño y criterios](docs/specs/2026-12-05-warmup-stretching-design.md)

## Silueta en Cinta

La sesión reutiliza la figura articulada para ilustrar marcha suave, marcha viva y trote. El reloj y las acciones conservan su sitio durante los cambios de paso y la figura respeta el movimiento reducido. [Diseño y comprobaciones](docs/specs/2026-12-05-treadmill-silhouette-design.md)

## Circuitos de calistenia

Ajustar rutina ofrece dos circuitos por zona. Estándar incorpora trabajo de fuerza, aperturas y burpee por pasos. Cuerpo completo reserva los últimos bloques activos al abdomen según la duración. Suave funciona de pie y sin saltos. El plan conserva sus objetivos y su progreso. [Diseño y pruebas](docs/specs/2026-12-05-calisthenics-design.md)


## Dificultad progresiva

Intenso añade ritmo controlado y pausas. Avanzado aumenta la palanca y ofrece carga asimétrica con apoyo. Los cuatro niveles comparten el mismo catálogo y el plan usa una dificultad temporal. La duración, los descansos y la referencia calórica de Estándar se conservan en ambos niveles nuevos. [Diseño y pruebas](docs/specs/2026-12-05-higher-levels-design.md)


## Accesos superiores

Ajustar rutina y Plan de entrenamiento están debajo del título de Ejercicios. En Cinta aparece Ajustar rutina con audio. Cada acceso abre su diálogo y Atrás devuelve al selector o al recorrido desde el plan. [Diseño y pruebas](docs/specs/2026-12-05-top-route-actions-design.md)

### Pantalla durante una sesión

El temporizador visible solicita mantener la pantalla activa en ambos modos. No persiste el permiso, no altera la pausa al ocultarse y falla sin impedir el entrenamiento. [Diseño y criterios](docs/specs/2026-12-06-session-screen-design.md).
