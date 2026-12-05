# Guías animadas y música en las rutinas

El usuario pidió ver cómo se ejecutan los ejercicios y poder acompañarlos con música. Se conservan las duraciones, niveles, instrucciones, advertencias, descansos y comportamiento del temporizador. No se añaden servicios, registros ni descargas externas.

- **MEDIA-1:** Los pasos activos muestran una ilustración correspondiente al movimiento; calentamiento y vuelta a la calma muestran marcha lenta, y los descansos no muestran ejercicios. Las poses son orientativas, no un ritmo obligatorio. Evidencia: `tests/motion.test.mjs` y humo móvil.
- **MEDIA-2:** El control «Pausar animación» es independiente del reloj, que también detiene el dibujo al pausar. Se muestra una pose fija con la preferencia del dispositivo de movimiento reducido, salvo activación explícita. Los mismos pasos se pueden seguir leyendo. Evidencia: humo móvil.
- **MEDIA-3:** Música instrumental original, opcional y apagada al abrir la aplicación. Puede encenderse o apagarse durante una sesión; se silencia al pausar, cambiar de aplicación o terminar. Si falla el audio, las rutinas funcionan igual. En v6, el [estilo elegido acompaña el ejercicio y el instrumental suave el resto de fases](2026-12-05-weight-and-music-design.md). Evidencia: pruebas del módulo y humo móvil.
- **MEDIA-4:** Ilustraciones y música funcionan desde la caché en la misma subruta de GitHub Pages, sin dependencias de ejecución ni red una vez preparados los recursos. Evidencia: humo de recarga offline.

Decisiones: SVG local en lugar de vídeo por tamaño y control de movimiento; síntesis local en lugar de streaming por acceso sin red y ausencia de pistas de terceros. Dot decide sobre presentación, pruebas e integración. Sergio conserva la decisión sobre nuevos ejercicios, alcance o estilos musicales. No hay decisiones bloqueantes.

En v8 se actualizan todas las ilustraciones y cada una incorpora una indicación de técnica. La plancha se muestra en una postura fija. [Criterios TEC-1 y TEC-2](2026-12-05-technique-demos-design.md)

En v10, la [guía por voz local](2026-12-05-voice-guidance-design.md) añade una locución opcional y atenúa la música mientras habla.
