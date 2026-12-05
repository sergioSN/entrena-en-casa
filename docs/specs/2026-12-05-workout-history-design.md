# Historial local y progreso

El usuario pidió ver lo entrenado, su evolución y una estimación del gasto. No hay cuentas, analítica, objetivos de peso, sincronización ni servidor de datos. El peso introducido se usa para esa sesión. La [preferencia para recordarlo](2026-12-05-weight-and-music-design.md) es opcional y se guarda en una clave propia. En el historial quedan fecha local, segundos y kcal estimadas si se calcularon. El mismo navegador y perfil conserva los datos hasta borrarlos; otros perfiles o usuarios del mismo perfil no tienen aislamiento entre sí.

- **HIST-1:** Guardar al completar o confirmar terminar si transcurrió al menos un segundo. El tiempo es el del temporizador contando (incluye la recuperación guiada, excluye pausas y tramos saltados); no mide movimiento. Pruebas: `tests/timer.test.mjs`, `tests/history.test.mjs`.
- **HIST-2:** El gráfico muestra el tiempo de cada uno de los últimos siete días de calendario locales y el total; las barras repiten su dato en texto. El historial se puede ampliar y borrar con confirmación. Pruebas: `tests/history.test.mjs`, `tests/browser-smoke.mjs`.
- **HIST-3:** Peso opcional, sin historial de peso. Kcal de actividad = suma de (MET - 1) × peso en kg × duración de cada fase en horas, redondeada al final. Las referencias del [Adult Compendium](https://pacompendium.com/adult-compendium/) son aproximaciones para adultos: [caminar muy despacio](https://pacompendium.com/walking/) 2,3 para calentamiento/vuelta a la calma; [permanecer de pie](https://pacompendium.com/inactivity/) 1,3 para recuperación; [calistenia suave/moderada](https://pacompendium.com/conditioning-exercise/) 2,8/3,8 para ejercicio. No mide esfuerzo individual ni si se ejecutó el movimiento. Pruebas: `tests/history.test.mjs`, `tests/browser-smoke.mjs`.
- **HIST-4:** Si el navegador no permite guardar, el entrenamiento sigue y se avisa. Al abrir sin red, el historial y sus controles siguen disponibles. Pruebas: `tests/history.test.mjs`, `tests/browser-smoke.mjs`.

Dot decide la presentación y la integración; Sergio conserva las decisiones de ampliación (por ejemplo, exportación o sincronización). No hay decisiones bloqueantes.

En v12 las sesiones de cinta añaden el campo opcional `activity: "treadmill"` a sus entradas v1 y registran únicamente tiempo, con kcal nulas. [Criterio CIN-4](2026-12-05-treadmill-design.md)

Desde v18, Intenso y Avanzado usan los mismos 3,8 MET de ejercicio que Estándar. La etiqueta de dificultad no modifica los registros existentes. [Diseño y pruebas de niveles](2026-12-05-higher-levels-design.md).
