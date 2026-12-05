# Calentamiento y estiramientos

Sergio quiere ver el calentamiento y poder estirar al terminar en ambos recorridos. Inicio nombra y mide el primer y último tramo existentes. En sesión se mantienen sus etiquetas, indicaciones, reloj y avisos locales.

Al completar la vuelta a la calma aparece «Estirar» en la pantalla de fin. «Volver a las rutinas» sigue visible como acción principal. Un diálogo nativo ofrece dos posturas seleccionadas según la zona de la sesión o Cinta, 20 segundos por lado, sin material y con apoyo estable si hace falta. En Cinta, la pantalla de fin y la guía piden detener la máquina con sus controles y bajar antes de estirar.

Salir antes o saltar el tramo final deja la opción oculta. La guía carece de temporizador, reproducción y escritura de datos. Así se conserva la sesión registrada y se puede omitir la guía sin más pasos. Codex implementa y verifica. [American Heart Association](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down)

| ID | Criterio | Evidencia prevista |
| --- | --- | --- |
| EST-1 | Duraciones reales de calentamiento y vuelta a la calma, Empezar visible al cargar ambos recorridos a 320 y 390. | Humo y capturas |
| EST-2 | Solo al completar la vuelta a la calma, con guía de zona y requisito visible de seguridad en Cinta. | Humo por recorrido y zona |
| EST-3 | Guía opcional y silenciosa. Escape y Cerrar devuelven el foco. Abrir, cerrar u omitir conserva historial y plan. | Humo y comparación de almacenamiento |
| EST-4 | El caché v13 incluye la guía. Actualizar desde v12 conserva peso, historial, ajustes y plan. | Chromium con v12 real y red desactivada tras actualizar |

La revisión visual comprueba que Empezar y las acciones del fin se ven antes de desplazarse y que el diálogo se lee y cierra a 320 × 640 y 390 × 844. Sin decisiones pendientes.

**EST-5.** Inicio agrupa «Ritmo» y «Duración» con separación visible de al menos 12 px. Empezar, los selectores y el aviso de Cinta conservan su jerarquía. Las recomendaciones completas quedan en «Cómo funciona». Pausar se ve entero al iniciar Cinta. El humo mide los controles y la separación con Chromium a 320 × 640 y 390 × 844 sin conexión y las capturas comparan v12 con v13.
