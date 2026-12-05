# Entrena en casa

PWA estática en español para hacer sesiones de **5, 15 o 30 minutos sin pesas**. Salta un paso si lo necesitas, pausa y continúa a tu ritmo. Incluye calentamiento, descansos y vuelta a la calma.

- **Suave**: ejercicios de pie o con apoyo de pared o silla estable.
- **Estándar**: añade movimientos de suelo y permite activar una **tabla de flexiones opcional**, compatible con el estilo de las tablas Crivit. Usa solo las posiciones y agarres previstos por tu manual. No es un producto oficial ni indica posiciones por colores.

- **Durante la rutina**: demostraciones animadas a tu ritmo, con botón de pausa. Puedes activar la música antes de empezar o durante la sesión. En «Ajustar rutina» elige Dance, Trance, Dance 90/2000, EDM o Hard Dance para los ejercicios. En calentamiento, descansos y vuelta a la calma suena un fondo instrumental suave.
- **Mi progreso**: historial y barras de los últimos 7 días en el mismo navegador. El peso es opcional y sirve para estimar kcal. Puedes recordarlo solo en este navegador y borrarlo con «Olvidar peso» en «Ajustar rutina». El historial guarda tiempo y kcal estimadas cuando se calculan.

- **Rutina libre**: cuerpo completo, piernas y glúteos o brazos, pecho y abdomen. Las tres zonas admiten 5, 15 o 30 minutos.
- **Plan Coge ritmo en casa**: seis sesiones guiadas, sin calendario. Usa «Preparar sesión del plan», adapta el nivel y empieza. Se registra la siguiente cuando llegas al final con al menos el 80 % del tiempo de ejercicio. El avance es local y no se sincroniza.

## Abrir e instalar

Sirve esta carpeta por HTTP en localhost o por HTTPS en la web. Para GitHub Pages no hay paso de compilación: los archivos de esta carpeta son el sitio. Todos los recursos usan rutas relativas y funciona bajo el nombre del repositorio.

```sh
python3 -m http.server 8000
# Abre http://localhost:8000/
npm test
node --check app.mjs
node --check sw.js
```

En Android, usa el botón «Instalar» si el navegador lo ofrece, o la opción de su menú. En Safari para iPhone, usa Compartir → Añadir a pantalla de inicio si aparece. **Abre la app una vez con conexión**, hasta que indique que el navegador ha guardado los recursos. Puedes volver a abrirla sin red desde el mismo navegador o instalación; puede dejar de hacerlo si borras sus datos.

No hay registro, analítica, perfiles ni sincronización. El historial es local y se puede borrar desde «Mi progreso». La sesión actual se mantiene mientras la página siga abierta, y se pausa si pasas a otra app o pestaña. No sustituye indicaciones profesionales y puedes parar si algo no te sienta bien.

## Proyecto

[Diseño](DESIGN.md) · [Especificación y criterios](docs/specs/2026-12-05-entrena-en-casa-design.md) · [Reglas específicas](AGENTS.md). El proyecto fija una revisión del arnés común en `.harness-lock.json`. Si cambian los recursos públicos, aumenta la versión de caché en `sw.js`.

[Criterios de animación y música](docs/specs/2026-12-05-workout-media-design.md) · [Criterios y cálculo del historial](docs/specs/2026-12-05-workout-history-design.md). Para actualizar, abre la app con conexión: se descargará la versión disponible sin interrumpir una rutina. En Inicio, usa «Actualizar app» cuando aparezca o recarga la página. En «Ajustar rutina» puedes probar «Ver animación de ejemplo» y elegir «Música de fondo». En la cabecera de Inicio, usa el icono «Compartir app» para compartir o copiar su enlace público. Si falla la copia, el enlace queda visible y seleccionado para copiarlo manualmente.

[Diseño y criterios del plan y selección por zonas](docs/specs/2026-12-05-training-plan-design.md).

En «Ajustar rutina» puedes abrir la guía de agarres. Los esquemas muestran separación relativa de las manos. Identifica las posiciones admitidas con el manual de tu unidad. En «Brazos, pecho y abdomen» con nivel Estándar hay una plancha de antebrazos en el suelo, incluso en la sesión de 5 minutos. [Demos y técnica](docs/specs/2026-12-05-technique-demos-design.md)

En «Ajustar rutina», «Guardar ajustes» recuerda tu rutina habitual en este navegador. La guía por voz viene activa. «Probar voz» reproduce la muestra incluida y «Repetir indicación» vuelve a leer el paso actual. Puedes apagar la guía. La voz incluida funciona sin conexión una vez guardados los recursos. [Procedencia y generación de los clips](voice-audio/README.md)

En Inicio, «Ejercicios» conserva tu rutina habitual y «Cinta» ofrece caminar o caminar y trotar, en 5, 15 o 30 minutos. La cinta se maneja desde sus propios controles. El historial local indica el tiempo de las sesiones de cinta. «Cómo funciona» abre una guía breve.
