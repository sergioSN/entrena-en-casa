# Plan: pantalla activa

[Especificación](../specs/2026-12-06-session-screen-design.md)

1. Probar los controles reales de Cinta y Ejercicios con la API instrumentada
   en Chromium móvil; demostrar que v19 no solicita el bloqueo.
2. Enlazar la solicitud y liberación al temporizador compartido, mostrar su
   estado y actualizar versión, ayuda y README.
3. Ejecutar unidad, sintaxis, humo y actualización sin conexión. La prueba
   del apagado real queda a cargo del usuario.
