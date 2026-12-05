# Peso recordado y música por fases

Sergio quiere evitar introducir el peso en cada rutina y elegir música que acompañe el ritmo de cada fase. Los controles viven en «Ajustar rutina». El peso es opcional y las kcal son una estimación basada en el tiempo del reloj.

| ID | Comportamiento y código | Evidencia |
|---|---|---|
| PESO-1 | La casilla guarda en localStorage una preferencia independiente con los kg válidos entre 1 y 500, incluidos decimales. Si se vacía el campo, se conserva el permiso sin valor. Una edición inválida no sustituye el último valor válido. «Olvidar peso» borra valor y permiso. Integración en `app.mjs`. | `tests/browser-smoke.mjs`, sesiones sucesivas y recarga sin red |
| PESO-2 | El historial conserva fecha, segundos y kcal estimadas. El peso puntual se limpia al terminar. Si falla el almacenamiento, se puede entrenar con peso puntual. | `tests/history.test.mjs`, humo y actualización |
| AUDIO-1 | Cuatro bucles originales en `music.js`: Dance con bombo regular, Trance con arpegio rápido, Dance 90/2000 con acordes a contratiempo y EDM con bajo sincopado. Calentamiento, descanso y vuelta a la calma usan el mismo instrumental suave. | `tests/music.test.mjs`, humo con Web Audio nativo |
| AUDIO-2 | `app.mjs` sincroniza la música con el paso del reloj tanto por tiempo como al saltar. Silencio al abrir. [Preferencia desde v14](2026-12-05-default-music-design.md). Un único bucle activo, con buffers reutilizados dentro de la sesión y silencio en pausa, ocultación y fin. Una solicitud obsoleta o fallida nunca detiene el reloj. | Pruebas del reproductor y humo móvil |
| PWA-1 | Caché y texto v7. El paquete completo funciona sin red bajo la subruta y preserva historial y peso recordado al actualizar. | `tests/browser-upgrade.mjs` y humo |

Se usa el reproductor existente como punto de prueba para el ciclo de vida de Web Audio y la interfaz del navegador para el consentimiento y los cambios de fase. El historial mantiene el formato y la fórmula existentes. Síntesis local y almacenamiento local permiten usar las funciones sin streaming, cuentas ni servidor.

## Aceptación visual y sonora

En móvil, «Empezar» queda a la vista con Ajustar rutina plegado. Los bucles de ejercicio tienen pulsos y timbres diferenciados y la pista suave tiene menor amplitud y prescinde de percusión.

## Decisiones pendientes

Ninguna. Codex se encarga de integración y verificación.

## Compartir la app

**SHARE-1.** La única acción de compartir es un icono en la cabecera de Inicio tanto en el navegador como en la PWA. Tiene nombre accesible y título «Compartir app», un objetivo táctil de al menos 44 × 44 px y queda visible junto con Empezar en pantallas de 320 × 640 y 390 × 844 px. El campo de copia manual aparece en Inicio con el foco y el enlace seleccionado, incluso con Ayuda cerrada. `app.mjs` pasa exclusivamente el nombre y la URL pública canónica a Web Share. Cuando el diálogo se cancela con `AbortError`, el estado queda en blanco y el portapapeles intacto. Si la función falta o falla de otra forma, se intenta copiar la URL y se ofrece un campo seleccionable si falla la copia. El humo simula destino nativo, cancelación y fallos de portapapeles sin envío.

En v9 se añade Hard Dance a 150 BPM como quinto estilo seleccionable para el ejercicio. El instrumental suave se mantiene en las demás fases. [Criterio HARD-1](2026-12-05-rigged-demos-design.md)
