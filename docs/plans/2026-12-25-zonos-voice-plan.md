# Plan para mejorar la voz de Entrena en casa (pendiente)

[Diseño y aceptación ZV-1 a ZV-6](../specs/2026-12-25-zonos-voice-design.md).

**Todavía no se ha implementado ni sustituido ninguna voz.** La base comprobada el 25/12/2026 es `main` en `b0a2d02c10fe7acf4a39c3d0b1f72e0b41422cf1`; refrescarla antes de comenzar y aplicar el [AGENTS.md local](../../AGENTS.md) y el arnés fijado.

1. **Preparación y barrera de viabilidad.** Revisar el estado de Git, fuentes del motor, revisiones y derechos de voz. Confirmar recursos (arquitectura, RAM, disco, CPU/GPU, acceso autorizado a la descarga) y coste cero adicional; si la variante exacta no encaja, ensayar Mini CPU/GGUF sin asumir que su calidad es mejor. Conservar un manifiesto de la base Piper. No abrir credenciales, activar gasto ni descargar automáticamente 40 GB. Si no se puede generar y exportar una muestra localmente, detener aquí y registrar bloqueo.
2. **Piloto aislado (ZV-1/3/6).** Extraer las frases reales de `warm`, `squat`, `rest`, `cinta-finish` del inventario de `scripts/generate-voice.py` y `voice.mjs`; generar cuatro MP3 en carpeta temporal. Medir duración, silencio, pico y peso; comparar a volumen equivalente con los originales. Solicitar escucha y aprobación de la voz (incluido es-ES, pronunciación, motivación y aviso de Cinta). Guardar informe y muestra verificable; rechazar las frases que no cumplan. Ningún audio actual se sobrescribe.
3. **Automatización y lote candidato (ZV-2/3).** En una nueva rama, separar si procede la extracción de textos de `scripts/generate-voice.py` y añadir adaptador de renderizado fijado, manteniendo el camino Piper. Añadir manifiesto de procedencia en `voice-audio/`; generar el conjunto completo de 42 archivos en staging local, sin duplicar listado ni incorporar modelos a Git. Añadir pruebas que fallen ante clip omitido, doble identificador, texto o hash incorrecto, duración/pico no válidos; verificar el rojo antes del verde. Escuchar y validar todos los clips; sustituirlos atómicamente solo si el lote es completo.
4. **Integración (ZV-4/5/6).** Mantener las rutas de `voice.mjs`; revisar `sw.js`, `index.html` y `README.md`, incluida la nueva versión de caché al cambiar clips públicos. Actualizar `voice-audio/README.md` con procedencia, licencia y comando real, y referencias de pruebas `@linked` si procede. Preservar el control de `app.mjs`, `timer.mjs` y `music.js` (no modificar comportamiento para acomodar las nuevas locuciones). Adaptar la prueba de actualización para la base realmente vigente. Verificar con música, sin música, offline y con pausa/salto/Repetir/ocultación tanto en Ejercicios como Cinta.
5. **Gate y entrega.** Desde la raíz en un entorno autorizado, con Node 22 y Corepack, y Playwright/Chromium para las pruebas de navegador:

   ```sh
   corepack enable pnpm
   pnpm install --frozen-lockfile
   pnpm test
   node --check app.mjs
   node --check sw.js
   node tests/browser-smoke.mjs
   node tests/browser-upgrade.mjs
   ```

   Los recorridos de voz y cinta se ejecutan dentro de `browser-smoke.mjs`. Servir desde una subruta; documentar pruebas reales de escucha móvil/escritorio y las no realizadas (el Xiaomi físico no se sustituye por emulación). Dejar revisión de solo lectura y repetir pruebas tras correcciones. No habilitar gasto de GitHub Actions: usar local o Codex Cloud. Si falta cualquier evidencia, no publicar. Con lote aprobado y validado, preparar una entrega independiente; la publicación es una decisión posterior del responsable.
6. **Rollback si la candidata falla.** Preparar restauración integral de los MP3 originales, generador y procedencia Piper desde la revisión vigente antes de la migración. Usar un nuevo identificador de caché y pie de versión coherente para que la actualización distribuya el paquete correcto; probar que se conserva progreso, historial, peso y preferencias sin borrar los datos del navegador.

Archivos de referencia: `voice.mjs`, `scripts/generate-voice.py`, `voice-audio/README.md`, `tests/voice.test.mjs`, `tests/browser-voice.mjs`, `tests/browser-treadmill.mjs`, `tests/browser-smoke.mjs`, `tests/browser-upgrade.mjs`, `sw.js`, `index.html`. No modificar esos archivos en la fase de documentación.
