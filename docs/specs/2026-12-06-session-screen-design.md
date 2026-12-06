# Pantalla activa durante el entrenamiento

La versión 19 no solicita mantener la pantalla encendida; al apagarse la
pantalla el documento se oculta y el tiempo se pausa. Cinta y Ejercicios (también
el plan) comparten el mismo ciclo de sesión.

- **ACC-1:** Pedir Screen Wake Lock al iniciar y continuar un temporizador
  visible de ambos modos; liberarlo al pausar, terminar o salir de la página.
  Si el usuario cambia de app, conservar la pausa existente y no reanudar solo.
- **ACC-2:** Si el navegador no lo admite, rechaza o libera el bloqueo, avisar
  sin parar la sesión visible. Si una petición pendiente llega tras la pausa,
  soltarla sin cambiar el estado de la sesión.
- **ACC-3:** Publicar todos los recursos juntos sin perder ajustes, historial
  ni plan y conservar el funcionamiento sin conexión; no añadir dependencias.
- **Comprobación real pendiente (Sergio):** superar el tiempo de apagado
  normal en Cinta y Ejercicios en el móvil físico. El navegador decide si
  concede la solicitud, especialmente con ahorro de batería.

No usar vídeos silenciosos ni cambiar el tiempo de apagado del dispositivo.
El inicio automático de la cinta física y el temporizador en segundo plano
no forman parte del cambio.
