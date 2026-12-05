# Evidencia de guía por voz en v10

La prueba de visibilidad falló primero en v9, que no tenía casilla de guía. En v10:

| Criterio | Resultado |
| --- | --- |
| VOZ-1 | Node probó voces vacías, inglesas, españolas remotas y la selección local preferente y alternativa. También probó un motor que ignora la voz solicitada. Chromium probó recuperación en voiceschanged sin reproducción automática. |
| VOZ-2 | El humo pulsó y comprobó la prueba inicial, Empezar y Repetir indicación con activación de usuario. El reloj recorrió calentamiento, ejercicio, descanso, vuelta a la calma y fin natural. Node comprobó una pauta breve por cada una de las 16 claves de ejercicio. |
| VOZ-3 | Con síntesis simulada se probaron pulsaciones repetidas, saltos rápidos, eventos obsoletos, pausa, saltos en pausa, cambio de visibilidad y salida. El tiempo quedó inmóvil en pausa. |
| VOZ-4 | Chromium usó un GainNode nativo a 1 y 0,28 sobre el instrumental suave y Hard Dance. Fin, error, cancelación y timeout recuperaron la ganancia. Desactivar música mientras hablaba no arrancó otra fuente y el máximo fue una fuente activa. |
| VOZ-5 | Chromium actualizó desde v1–v9. El caso v9→v10 conservó los valores de peso, historial y plan, y recuperó voice.mjs y los recursos reales de la caché sin conexión. Con voz simulada, comenzó la locución y cambió de fase sin red. |

[Capturas en 320 y 390 px](capturas-voz.jpg). El aviso de voz disponible procede de una prueba de voces aparecidas durante la sesión. El inventario nativo sin red devolvió `{"supported":true,"voices":[]}` y se verificó el aviso de ausencia de voz. Quedaron sin verificar la reproducción de voz real y el comportamiento en teléfonos físicos.

Gate verde: `npm test` (47 pruebas), `node --check` para app.mjs, voice.mjs, music.js, sw.js y los tres módulos de navegador, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`. Revisión propia contra la base v9.
