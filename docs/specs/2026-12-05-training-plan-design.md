# Entrenar con variedad y retomar un plan

**Objetivo:** que la PWA sirva para entrenar cada semana sin depender de una suscripción. La [ficha pública de la aplicación de referencia](https://play.google.com/store/apps/details?hl=es&id=homeworkoutapp.homeworkout.fitness.workout.loseweight) describe planes y rutinas por zonas; se adopta el patrón, no sus sesiones, textos, gráficos ni promesas de resultados. La app no presupone asesoramiento personal.

| ID | Aceptación | Evidencia |
|---|---|---|
| PLAN-1 | Rutina libre: cuerpo completo, piernas y glúteos, o brazos, pecho y abdomen; 5/15/30 min, suave o estándar. Tabla solo para flexiones en estándar; el resto no la requiere. Todo movimiento conserva instrucciones, alternativa y demostración. | Catálogo y animaciones en Node; preparación móvil. |
| PLAN-2 | Plan original de tres semanas con dos sesiones semanales a ritmo propio, alternando zonas y pasando de 5 a 15 min. Los descansos entre sesiones se sugieren; no hay fechas, bloqueos ni rachas. Se retoma en la siguiente sesión. | `tests/plan.test.mjs`, humo móvil. |
| PLAN-3 | Solo cuenta una sesión iniciada desde el resumen del plan si llega al final y el reloj cuenta al menos el 80 % del tiempo de ejercicios (no cuenta pausas ni descanso). Terminar antes o saltarlo todo no lo adelanta. El historial general sigue separado. | Prueba del plan, regresión del reloj y recorrido móvil acelerado. |
| PLAN-4 | Solo se guarda el número de sesiones completadas en este navegador; no se guarda un calendario. Repetir el plan al completarlo no borra el historial. No requiere red, cuentas ni servicios. | Humo con recarga offline y prueba de almacenamiento bloqueado. |

Responsable de presentación y puesta en marcha: Dot. Sergio decidirá qué planes específicos o funciones hacen falta tras su uso. Se descartan por ahora sincronización, entrenador de voz, retos diarios y catálogo de contenido propietario. No hay decisiones bloqueantes.

Desde v8, Estándar de Brazos, pecho y abdomen incluye plancha de antebrazos sin tabla en el tercer intervalo de ejercicio. El plan conserva sesiones, orden y seguimiento. [Criterio TEC-4](2026-12-05-technique-demos-design.md)

Desde v17, **Ver próxima sesión** abre su resumen independiente bajo Ejercicios. [Navegación y pruebas](2026-12-05-neutral-home-design.md).
