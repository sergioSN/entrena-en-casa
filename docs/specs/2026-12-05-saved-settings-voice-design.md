# Guardar ajustes y voz incluida

En v10, el Xiaomi de Sergio muestra el aviso de voz local ausente y el peso recordado carece de confirmación de guardado. En v11 la voz usa clips locales generados con Piper y el guardado explícito conserva la rutina habitual.

| ID | Criterio | Evidencia |
| --- | --- | --- |
| AJ-1 | Guardar ajustes confirma solo una escritura exitosa. Restaura duración, zona, nivel, tabla, música y estilo. Preparar una sesión del plan conserva el par duración/zona habitual. | Pruebas de almacenamiento y Chromium móvil |
| AJ-2 | El peso conserva su clave y consentimiento independientes. El campo muestra el guardado automático, y el botón de ajustes jamás persiste el peso. Olvidar funciona también sin red. | Chromium con recarga y almacenamiento bloqueado |
| VO-1 | La voz arranca activa, en silencio al abrir. El interruptor guarda su elección y Probar voz requiere toque. Los 21 clips MP3 en español se reproducen sin speechSynthesis, micrófono o servicio remoto. | Modelo fijado, script y playback nativo sin inventario |
| VO-2 | Empezar desbloquea AudioContext incluso sin música. Pausa, salto, salida y ocultación invalidan cargas y fuentes antiguas. Una voz activa atenúa música y restaura el nivel al finalizar. | Node para carreras, Chromium para Web Audio |
| PWA-11 | Caché y pie v11. Actualización de v10 conserva peso, historial y avance. | Prueba real de actualización y recarga sin conexión |

La voz conserva las pautas cortas de las fases y anuncia un descanso genérico para limitar el conjunto de clips. Repetir opera sobre el paso en marcha. La sesión del plan puede cambiar los controles temporalmente. El perfil local guarda solo preferencias conocidas y deja las claves anteriores intactas. No se cambia el temporizador. Codex implementa y verifica.
