# Entrena en casa

PWA estática en español para hacer sesiones de **5, 15 o 30 minutos sin pesas**. Salta un paso si lo necesitas, pausa y continúa a tu ritmo. Incluye calentamiento, descansos y vuelta a la calma.

- **Suave**: ejercicios de pie o con apoyo de pared o silla estable.
- **Estándar**: añade movimientos de suelo y permite activar una **tabla de flexiones opcional**, compatible con el estilo de las tablas Crivit. Usa solo las posiciones y agarres previstos por tu manual. No es un producto oficial ni indica posiciones por colores.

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

No hay registro, analítica, perfiles ni historial. La sesión actual se mantiene mientras la página siga abierta, y se pausa si pasas a otra app o pestaña. No sustituye indicaciones profesionales y puedes parar si algo no te sienta bien.

## Proyecto

[Diseño](DESIGN.md) · [Especificación y criterios](docs/specs/2026-12-05-entrena-en-casa-design.md) · [Reglas específicas](AGENTS.md). El proyecto fija una revisión del arnés común en `.harness-lock.json`. Si cambian los recursos públicos, aumenta la versión de caché en `sw.js`.
