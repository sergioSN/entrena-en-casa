# Entrega de técnica en v8

- **TEC-1.** Las 18 demos activas usan la figura articulada. Se revisaron las vistas de conjunto y las [capturas móviles](capturas-moviles.jpg). La flexión con tabla conserva los contactos de ambas manos y pies durante todo el ciclo. La revisión visual detectó y corrigió el cruce de piernas en las vistas frontales.
- **TEC-2.** El humo comprobó movimiento reducido, activación explícita, pausa de la figura y texto legible.
- **TEC-3.** El humo abrió la guía relativa a 320 y 390 px. Su texto cita los dos resúmenes de EMG y remite al manual para identificar posiciones autorizadas.
- **TEC-4.** La prueba de plancha falló primero con el ejercicio anterior. Ahora el intervalo se mantiene en las tres duraciones y la figura permanece fija al correr el reloj. El plan histórico conserva su secuencia, clave y reglas.
- **TEC-5.** Chromium actualizó desde v1–v7 a v8. Desde v7 se verificó el historial íntegro, peso y avance del plan, y se utilizaron la guía, la flexión con tabla y la plancha con el contexto sin conexión.

## Gate y revisión

`npm test` pasó 39 pruebas. `node --check` pasó en `app.mjs`, `motion.mjs`, `routines.mjs`, `sw.js` y las dos pruebas de navegador. Pasaron `node tests/browser-smoke.mjs`, `node tests/browser-upgrade.mjs` y `git diff --check`. Para reproducir las capturas, ejecutar el humo con `TECHNIQUE_SCREENSHOTS` apuntando a un directorio de salida.

Revisión propia contra v7. Estándares y criterios sin hallazgos abiertos. Las capturas provienen de emulación móvil. Para identificar agujeros de la tabla concreta hace falta la marca y el modelo, el IAN o una foto de la leyenda.
