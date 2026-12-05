# Entrena en casa

Usa ai-de-harness en el SHA de `.harness-lock.json`. En Codex Cloud realiza la
[comprobación explícita de arranque](https://github.com/sergioSN/opencode-harness/blob/d496bb738c588225f47d0b56a5c4cfdc1d16feb1/docs/codex-cloud.md#inicio-explícito-de-cada-tarea-en-codex-cloud),
lee AGENTS.md común y local, y usa `ship-change` cuando se aplique.

- Es una app estática en español: sin dependencias de ejecución, cuentas, análisis de uso ni transmisión de datos personales.
- No usar URLs absolutas desde la raíz para recursos: GitHub Pages sirve la app bajo el nombre del repositorio.
- Las sesiones deben sumar exactamente los minutos anunciados e incluir calentamiento y vuelta a la calma. La tabla de flexiones es opcional; conservar siempre una alternativa sin ella.
- Mantener `DESIGN.md` y la especificación enlazada al cambiar controles, datos o funcionamiento sin conexión.
- Comprobaciones: `npm test`, `node --check app.mjs`, `node --check sw.js`; servir desde una subruta y comprobar selección, pausa y recarga sin conexión. Incrementar la versión de caché al cambiar recursos públicos.
- Si un cambio afecta a usuarios, compatibilidad o comandos de desarrollo, actualiza el `README.md` en la misma PR con los pasos y etiquetas reales. Enlaza la especificación y las pruebas; no anuncies como publicada una función aún no desplegada.
