# Auditoría y verificación de v9

La [hoja v8](v8-contactos.jpg) se capturó antes de editar desde 451330d4d27e0117b4732cdb9468fa5954db161a. Cada ciclo tiene seis fotogramas reproducidos por el renderizador SVG en Chromium al 4, 21, 38, 54, 71 y 88 por ciento, más una muestra de la plancha fija. Las distancias de la tabla se midieron en 120 muestras del modelo v8 y se expresan en unidades SVG. Se desconoce qué ejercicio vio Sergio.

| Demo v8 | Hallazgo reproducido | Prevención |
|---|---|---|
| Marcha, calentamiento y enfriamiento | La vista frontal hace parecer que el pie sube hacia atrás de la rodilla. La pantorrilla baja de 25 a 17 unidades y el zapato gira visualmente hacia un lado que no coincide con la rodilla. | Perfil, una planta siempre apoyada y prueba de dirección de rodilla y longitud en cada muestra. |
| Silla y sentadilla | Los muslos se alargan al sentarse. En silla, el muslo lejano va de 14,1 a 29,1. En sentadilla, el cercano va de 21,8 a 34,9. | Segmentos fijos, pies anclados y prueba de contacto intermedio. |
| Bisagra | La espinilla cambia de longitud y las rodillas parecen retroceder con el torso. | Pies fijos, inclinación desde la cadera y prueba del lado de flexión. |
| Puente | La pantorrilla cercana va de 40,7 a 50 mientras sube la cadera. Los brazos se leen separados del suelo. | Pantorrillas fijas y antebrazos apoyados, con lecturas del perfil y longitud. |
| Extensión de cadera | Se acorta la pierna que se eleva. En la alternancia las extremidades se superponen y el apoyo es difícil de distinguir. | Sockets cercanos y lejanos estables, contactos a pared y al menos un pie apoyado. |
| Rodilla y mano contrarias | El muslo baja de 27,7 a 12 y el pie parece colgar detrás de la pierna en la vista frontal. | Perfil, lado de rodilla coherente y prueba de apoyo y proporciones. |
| Bird dog | El muslo cercano varía de 22,1 a 45,4. Entre fotogramas la rodilla apoyada parece despegarse. | Rotación de dos segmentos alrededor de la cadera. Prueba de rodilla apoyada, palma contraria en suelo y longitud de las cuatro extremidades. |
| Pasos laterales y talones | En los laterales ambos pies se deslizan mientras aparentan estar plantados. Al elevar los talones la puntera pierde lectura de contacto. | Paso lateral con levantamiento alterno, prueba de un apoyo continuo y puntera fija en vista de talones. |
| Flexiones en pared, inclinado y tabla | Se ven longitudes desiguales o variables. En inclinadas la pantorrilla cercana va de 31,9 a 36,8. | Piernas alineadas, manos y pies anclados y prueba de contactos. La revisión también bloquea el descenso del codo por debajo del suelo en tabla. |
| Elevar brazos, abrir brazos y plancha | No se confirmó inversión de rodillas en la hoja. La plancha ya era fija. | Renderizador articulado común. La prueba confirma antebrazos horizontales y pose fija. |

[Hoja v9 a 320 px](v9-contactos-320.jpg) · [Hoja v9 a 390 px](v9-contactos-390.jpg)

## Audio y gate

- [WAV original de una frase Hard Dance](hard-dance.wav), 12,8 s, mono, 22.050 Hz. Exportado desde el renderizador nativo de Chromium a partir del búfer que reproduce el AudioContext de la app. Es evidencia de revisión y no un recurso de reproducción.
- HARD-1. Pico 0,280 frente a 0,076 del suave. Se detectaron 32 ataques separados por 0,4 s, RMS entre 0,0965 y 0,1073. RMS del contratiempo 0,0687 y del hueco anterior 0,0059. Diferencia RMS entre dos compases con bombo equivalente 0,0239. Las cinco formas de onda de v8 se compararon byte a byte a 48 kHz.
- RIG-1/2. Las 18 demos pasaron 120 comprobaciones de geometría por ciclo. Chromium verificó pausa, movimiento reducido y presencia de guía y controles.
- OFF-1. Chromium actualizó desde v1–v8. Desde v8 se comprobaron historial íntegro, peso, plan, archivos de caché y reproducción real de Hard Dance en modo sin red.
- Gate: `npm test` (41 pruebas), `node --check` en módulos y ambos scripts de navegador, `git diff --check`, `node tests/browser-smoke.mjs` y `node tests/browser-upgrade.mjs`.
- Alcance de la revisión propia: Chrome emulado y validación del modelo 2D. Queda fuera la comprobación en móviles físicos, altavoces reales y la correspondencia de orificios de la tabla Fostoy concreta. Sin cambios de privacidad, datos o instalación.
