# Evidencia

- UX-1: antes del arreglo, Chromium no encontraba el botón Empezar sobre el
  pliegue a 320 × 640. Ahora lo verifica a 320 × 640 y a 390 × 844,
  con ajustes, plan e historial plegados.
- UX-2: humo Chromium verifica abrir Ajustar rutina, interpretar el resumen,
  volver a mostrar el campo ante un peso no válido, preparar y salir del plan,
  y acceder al historial. Se conservan tabla, música, animación y foco.
- UX-3: revisión visual a 390 × 844 y controles de 44 px mínimo; no hay
  desbordamiento a 320/390/1280 px. Icono nuevo en SVG y PNG de instalación.
- UX-4: Chromium comprueba actualización desde v1–v4, conserva el historial,
  no interrumpe una sesión en curso y reabre sin conexión.
- 35 pruebas unitarias, comprobación sintáctica y diff limpios. No se ha
  probado un dispositivo físico ni publicado durante la implementación.
