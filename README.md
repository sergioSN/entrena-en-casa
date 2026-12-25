# Entrena en casa

[**Abrir Entrena en casa**](https://sergiosn.github.io/entrena-en-casa/)

Entrena sin pesas durante **5, 15 o 30 minutos**, con calentamiento, descansos y vuelta a la calma. La app funciona en español y no requiere cuenta.

Al abrir, elige **Ejercicios** o **Cinta**. El botón con flecha **Atrás** vuelve a esa pantalla desde Ejercicios o Cinta. Al recargar, los recorridos aparecen sin seleccionar aunque tengas preferencias guardadas.

## Ejercicios

- Elige **Cuerpo completo**, **Piernas y glúteos** o **Brazos, pecho y abdomen**. **Suave** trabaja de pie, sin saltos ni ejercicios de suelo; **Estándar** añade calistenia como sentadillas, zancadas, flexiones, aperturas y burpees por pasos. Cuerpo completo termina con **1, 2 o 3 bloques de abdomen** desde Estándar, según la duración.
- **Intenso** añade descensos lentos y pausas. **Avanzado** añade más palanca y carga asimétrica con apoyo. Sube cuando mantengas la técnica con control. Puedes reducir el recorrido o usar **Pausar** y **Saltar paso**.
- Debajo del título de **Ejercicios**, abre **Ajustar rutina** y pulsa **Cambiar rutina** para alternar **Circuito A** y **Circuito B**. La lista muestra los ejercicios que vas a hacer. **Guardar ajustes** guarda tu rutina habitual. La tabla de flexiones es opcional desde Estándar: úsala solo en suelo firme con los agarres que admite el manual. La app ofrece alternativas sin tabla.
- El **Plan Coge ritmo en casa** propone seis sesiones, sin calendario. Debajo del título de **Ejercicios**, abre **Plan de entrenamiento** y pulsa **Ver próxima sesión** para ver su zona, tiempo y progreso. Puedes adaptar la dificultad para esa sesión y pulsar **Empezar** en el resumen. En el resumen, el botón **Atrás** vuelve a Ejercicios y recupera tu selección de rutina libre. El avance es local y cuenta al terminar con al menos el 80 % del tiempo de ejercicio.

Durante una sesión de Ejercicios o Cinta, **Pantalla activa** indica que el navegador mantiene la pantalla encendida. Al pausar, terminar o salir de la app se libera. Si el móvil no lo permite (por ejemplo, con ahorro de batería), la app avisa y el temporizador sigue mientras la página esté visible. [Cómo se prueba](docs/specs/2026-12-06-session-screen-design.md).

## Cinta

En **Cinta**, elige **Caminar** o **Caminar y trotar**, selecciona la duración y pulsa **Empezar en cinta**. La animación muestra marcha suave, marcha viva o trote suave según el paso. La app solo guía y cronometra: usa los controles de tu máquina para cambiar el ritmo o detenerla. **Cómo funciona** abre una guía breve; no tienes que completarla para entrenar. **Ajustar rutina**, debajo del título de Cinta, abre los ajustes de audio. El historial de cinta registra el tiempo, no distancia ni calorías.

## Durante y después de entrenar

- **Pausar** y **Saltar paso** te permiten adaptar la sesión. La app se pausa al pasar a otra pestaña o app. Si completas la vuelta a la calma, **Estirar** muestra una guía opcional adaptada a la sesión. En Cinta, detén la máquina y baja antes de estirar.
- En **Ajustar rutina**, tanto en Ejercicios como en Cinta, la **guía por voz** y la **música** vienen activadas por defecto. No suenan hasta que empiezas; puedes apagarlas y la app recuerda tu elección. **Repetir indicación** reproduce el paso actual. La voz en español funciona también sin conexión. Puedes elegir Dance, Trance, Dance 90/2000, EDM o Hard Dance durante el ejercicio; las fases suaves usan instrumental.
- **Mi progreso** muestra el historial y un gráfico de los últimos 7 días. En **Ejercicios → Ajustar rutina** puedes guardar tu peso para estimar kcal o usar **Olvidar peso**. La cifra es una estimación. Estándar, Intenso y Avanzado usan el mismo criterio conservador. El historial, el peso y los ajustes se quedan en este navegador: no se sincronizan.

## Instalar, actualizar y compartir

- En Android usa **Instalar** o **Añadir a pantalla de inicio** si el navegador lo ofrece. En iPhone, abre Safari y usa **Compartir → Añadir a pantalla de inicio**.
- Abre la app una vez con conexión para que guarde los recursos. Puedes volver a abrirla sin red desde esa misma instalación. Si aparece **Actualizar app** en Inicio, púlsalo; no hace falta borrar datos.
- El icono **Compartir app** envía o copia el enlace público, nunca tu historial.

## Desarrollo

GitHub Pages sirve el sitio sin compilarlo. Para abrirlo en local, ejecuta `python3 -m http.server 8000` en otra terminal.

Las pruebas usan el ejecutor de Node y no requieren paquetes adicionales. Desde la raíz, con Node 22 y Corepack, puedes ejecutar lo siguiente.

```sh
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm test
node --check app.mjs
node --check sw.js
# Con Playwright y Chromium disponibles:
node tests/browser-smoke.mjs
node tests/browser-upgrade.mjs
```

[Reglas del proyecto](AGENTS.md) · [Diseño](DESIGN.md) · [Accesos superiores](docs/specs/2026-12-05-top-route-actions-design.md) · [Prueba de accesos](tests/browser-top-actions.mjs) · [Recorridos de Inicio](docs/specs/2026-12-05-neutral-home-design.md) · [Prueba de recorridos](tests/browser-routes.mjs) · [Dificultad progresiva](docs/specs/2026-12-05-higher-levels-design.md) · [Prueba de niveles](tests/browser-levels.mjs) · [Calistenia y circuitos](docs/specs/2026-12-05-calisthenics-design.md) · [Plan](docs/specs/2026-12-05-training-plan-design.md) · [Cinta](docs/specs/2026-12-05-treadmill-design.md) · [Silueta de cinta](docs/specs/2026-12-05-treadmill-silhouette-design.md) · [Calentamiento y estiramientos](docs/specs/2026-12-05-warmup-stretching-design.md) · [Música por defecto](docs/specs/2026-12-05-default-music-design.md) · [Voz y procedencia de los clips](voice-audio/README.md) · [Historial y kcal](docs/specs/2026-12-05-workout-history-design.md).

**Mejora de voz futura (pendiente):** [propuesta ZONOS3](docs/specs/2026-12-25-zonos-voice-design.md) · [plan de evaluación e integración](docs/plans/2026-12-25-zonos-voice-plan.md). La voz incluida sigue siendo la actual.
