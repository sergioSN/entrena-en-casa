# Rutinas de cinta

Sergio quiere una guía de cinta para su pareja en el mismo Entrena en casa. Inicio tiene dos entradas al mismo nivel, Ejercicios y Cinta. Desde v17, Inicio queda sin selección al abrir. [Navegación actual](2026-12-05-neutral-home-design.md). El recorrido activo comparte el único selector de minutos y el botón Empezar. «Caminar» y 5 minutos son los valores iniciales. Quien entrena controla la máquina según su manual. La app aporta tiempos, indicaciones y audio.

| ID | Criterio | Evidencia |
| --- | --- | --- |
| CIN-1 | Inicio muestra ambos accesos en el primer pantallazo. Los dos funcionan por teclado. Empezar queda a la vista al entrar en cada recorrido. Zona, nivel, tabla y plan solo aparecen en Ejercicios. | Chromium a 320 × 640 y 390 × 844 |
| CIN-2 | Seis secuencias exactas de 300/900/1800 segundos. A ambos extremos, marcha suave de 2 minutos para 5 o 5 minutos para 15/30. Trote opcional y recuperación caminando. | `treadmill.mjs` y pruebas Node |
| CIN-3 | Sesión independiente sin animación, con fase y siguiente visibles. Pausar u ocultar detiene el reloj. Audio local por fase, repetición opcional, cancelación y misma atenuación musical. | Humo con Web Audio nativo y conexión desactivada |
| CIN-4 | Cinta no cambia selección, preferencias ni plan. El historial v1 conserva entradas existentes y añade `activity: "treadmill"` solo para cinta, con `kcal: null` y tiempo real del reloj. | Node y Chromium, salida y fin |
| CIN-5 | Pie y caché v12, incluidos módulo y seis clips nuevos. La actualización v11→v12 conserva plan, peso, preferencias e historial locales. | Prueba por service worker real |

En mixto se usan 20 s/40 s × 1, 30 s/70 s × 3 y 45 s/105 s × 8. En caminar se conserva el tiempo de cada tramo con paso algo más vivo y recuperación suave. El paseo breve es una introducción. Si cuesta hablar, se mantiene o reduce a marcha cómoda. La app no mide distancia, inclinación ni velocidad, y no se conecta a la máquina. El mismo perfil de navegador comparte historial; el almacenamiento de otro dispositivo es independiente. Codex implementa y verifica. [CDC · intensidad y conversación](https://www.cdc.gov/physical-activity-basics/measuring/index.html) · [AHA · calentamiento y vuelta a la calma](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down)

**CIN-6.** «Cómo funciona» abre a petición un diálogo nativo con tres pasos. Cerrar con botón o Escape devuelve el foco y conserva el recorrido y las selecciones. La apertura es silenciosa. Evidencia en `tests/browser-treadmill.mjs` y capturas.
