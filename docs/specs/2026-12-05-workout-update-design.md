# Actualización visible y demostración antes de entrenar

**Problema:** en una instalación anterior, una ventana abierta mantiene la copia antigua aunque haya una publicación nueva. Además, la demostración solo se veía al empezar y la música estaba apagada.

- **UPD-1:** la nueva versión completa toma el control cuando termina de descargar los recursos; no recarga una ventana abierta ni borra datos. Al recargar se puede usar incluso sin red. Evidencia: `tests/browser-upgrade.mjs`, desde cachés v1 y v2 con ventana abierta.
- **UPD-2:** una versión futura avisa «Actualización lista» y ofrece «Actualizar app» solo fuera de una sesión y de su confirmación. El aviso no aparece al instalar por primera vez. Las visitas con conexión revisan si hay una actualización.
- **UPD-3:** «Ver animación de ejemplo» aparece en Inicio, con control explícito. No hay animación automática en Inicio: funciona también con movimiento reducido porque el usuario la inicia. Durante una rutina se conserva la preferencia del dispositivo. «Música de fondo» permanece apagada hasta marcarla y empezar. Evidencia: `tests/browser-smoke.mjs`.

Dot decide la presentación y la política de actualización; no hay decisiones bloqueantes. No se toca el historial, audio ni las duraciones. Se descarta borrar datos o forzar una recarga durante el entrenamiento.
