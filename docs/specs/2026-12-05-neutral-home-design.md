# Inicio por recorridos

Inicio ofrece Ejercicios y Cinta sin una elección activa. Al entrar se muestran los controles de esa actividad, un resumen y un Empezar. La flecha Atrás retorna al selector y devuelve el foco. [Ubicación desde v19](2026-12-05-top-route-actions-design.md). La recarga muestra el selector incluso con ajustes guardados.

En Ejercicios se eligen zona, nivel y tiempo directamente. Cinta ofrece ritmo y tiempo. Los ajustes de voz, música y estilo son compartidos. Tabla y peso pertenecen a Ejercicios. Volver a elegir no borra lo seleccionado. Cinta conserva las elecciones en memoria durante la visita.

Ver próxima sesión abre bajo Ejercicios un resumen de progreso, zona y duración del plan. El nivel se puede adaptar para esa sesión. Volver o acabar restaura duración, zona, nivel y tabla de la rutina libre. Abrir el resumen no registra ni avanza. Solo se mantiene el avance existente al completar el objetivo.

| ID | Criterio | Evidencia |
| --- | --- | --- |
| INI-1 | Carga neutra, un recorrido a la vez, foco y Atrás, incluso tras recargar offline. | Chromium |
| INI-2 | Opciones y ajustes por contexto, valores persistentes y Empezar visible a 320 × 640 y 390 × 844. | Chromium y capturas |
| INI-3 | Resumen del plan con inicio directo y nivel adaptable, rutina libre intacta. | Chromium |
| INI-4 | v16 a v17 sin pérdida local, reloj y medios sin regresión. | Gate y service worker |

Aceptación visual en emulación móvil. Sin decisiones pendientes.
