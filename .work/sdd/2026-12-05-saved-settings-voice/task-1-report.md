# Evidencia de v11

| Criterio | Resultado |
| --- | --- |
| AJ-1 | `tests/settings.test.mjs` valida el esquema y los errores. `tests/browser-settings.mjs` guarda duración, zona, nivel, tabla, música y estilo a 320/390 px. Confirma la escritura y restaura los ajustes al recargar sin red. Preparar y guardar con un plan activo preserva los valores habituales. El almacenamiento bloqueado muestra un error. |
| AJ-2 | El mismo humo verifica que guardar ajustes con peso escrito y sin consentimiento deja intacta su clave. Consentir escribe el peso, muestra el aviso junto al campo y permite reabrir offline. Olvidar elimina valor y consentimiento. Una escritura bloqueada no confirma el peso. |
| VO-1 | Los 21 MP3 se generaron con Piper TTS 1.4.1. Una segunda generación produjo los mismos bytes con las herramientas fijadas. Chromium abrió en silencio, reprodujo Empezar con música apagada, probó la muestra explícita y conservó el apagado tras recarga. Inventario del sistema vacío y síntesis del sistema vedada por la prueba. La fuente nativa decodificó PCM no silencioso. [Procedencia, pin y guion](../../../voice-audio/README.md). |
| VO-2 | En ambos anchos el humo comprobó 12 inicios nativos, con máximo de una fuente de voz. Se probaron repetir, descanso, vuelta a la calma, fin por reloj, iniciar sobre la muestra previa, pausa, salto en pausa, salida, ocultación y carga tardía. El instrumental y Hard Dance conservan composición. Web Audio bajó la ganancia a 0,28 y la devolvió a 1. Los tests Node prueban aborto, expiración y fin tardío obsoleto. |
| PWA-11 | `tests/browser-upgrade.mjs` ejercitó v1–v10 y el camino real v10→v11 con historial, peso y avance. Con la conexión desactivada recuperó módulos y MP3, inició voz y entró en el ejercicio. |

Gate verde: `npm test` (47 pruebas), `node --check` para módulos públicos y pruebas de navegador, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Los navegadores usaron Playwright con Chromium real.

Se usó el ONNX sin cuantizar de Davefx distribuido por Sherpa-ONNX porque el acceso directo a Hugging Face devolvía 403. El SHA de ese ONNX difiere del archivo directo y quedó fijado junto con la configuración y el paquete. La ficha del paquete conserva el corpus CC0 declarado por Davefx. Se comprobó el audio mediante decodificación y reproducción Web Audio en Chromium con emulación móvil. Quedaron sin verificar el Xiaomi físico, su PWA instalada y su salida de altavoz. Sin despliegue.
