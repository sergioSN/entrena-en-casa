# Evidencia de implementación

- MEDIA-1: tests/motion.test.mjs recorre todos los niveles, opciones y duraciones; antes faltaba el módulo, después pasan ambos casos.
- MEDIA-2/3/4: tests/browser-smoke.mjs arranca Chromium, usa un viewport táctil de 390 px, verifica pose fija y animada, buffer Web Audio real, pausa/reanudación y carga con red desactivada. Incluye la tabla de flexiones.
- HIST-1/3: tests/timer.test.mjs prueba exclusión de pausas y tramos saltados; tests/history.test.mjs valida fórmula, error de almacenamiento, fechas locales y privacidad de campos.
- HIST-2/4: humo de navegador comprueba siete barras, persistencia tras recargar offline, cancelación y confirmación de borrado.
- No se ha comprobado en un teléfono físico ni se ha medido el esfuerzo del usuario.
