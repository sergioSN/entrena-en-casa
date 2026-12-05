# Guía por voz local

Sergio quiere seguir la rutina sin mirar la pantalla continuamente. La voz se activa voluntariamente por sesión de página en «Ajustar rutina» y ensaya una frase en el mismo gesto. Empezar intenta pronunciar el calentamiento dentro de su gesto. Los avisos automáticos dependen del navegador.

| ID | Contrato | Evidencia |
| --- | --- | --- |
| VOZ-1 | La casilla empieza apagada en cada carga. Solo se selecciona una voz española declarada local, con preferencia por es-ES. Un inventario vacío se vuelve a consultar con voiceschanged. Si falta una voz compatible, las instrucciones visibles siguen disponibles y aparece el motivo. | `voice.mjs`, pruebas Node y Chromium con síntesis simulada |
| VOZ-2 | Una locución breve al entrar en calentamiento, ejercicio, descanso o vuelta a la calma, y al finalizar por tiempo. Cada ejercicio tiene una indicación propia. «Repetir indicación» funciona con toque explícito durante el paso en marcha. El reloj conserva sus duraciones de 5/15/30. | Humo móvil con reloj virtual y pruebas de rutinas |
| VOZ-3 | Pausa, salto, salida y ocultación cancelan el mensaje anterior. Los saltos en pausa son silenciosos; al continuar se anuncia el nuevo paso. Las repeticiones rápidas del mismo mensaje activo no forman cola. Eventos de mensajes cancelados se ignoran. | Pruebas de carreras y humo móvil |
| VOZ-4 | Con audio activo, el inicio real de la voz baja la ganancia musical de 1 a 0,28. Fin, error, cancelación o un máximo de 14 s devuelven la ganancia original. Solo se modifica la ganancia, sin iniciar música ni añadir fuentes. | Web Audio nativo en Chromium, voz simulada |
| VOZ-5 | Caché y pie v10. El módulo, las indicaciones y una voz compatible siguen utilizables sin red. Historial, peso y plan se conservan en la actualización v9→v10. | Prueba de actualización y observación del motor local de Chromium |

No se solicita micrófono, no se usa una voz remota y no se persiste la preferencia. Se omiten cuentas atrás habladas para dejar espacio entre locuciones. Repetir solo se habilita con el reloj en marcha, de modo que nunca modifica el estado del reloj. Codex implementa y verifica. [Patrón de síntesis en LeoCartas](https://github.com/sergioSN/leocartas/blob/16b61c60b3c93b42484da761d701f4fc7638e139/app/src/lib/speech.ts) · [Repetición con gesto](https://github.com/sergioSN/leocartas/blob/16b61c60b3c93b42484da761d701f4fc7638e139/docs/components/ui/repeat-button.md)

Desde v11, los clips incluidos sustituyen la síntesis del navegador. La voz se activa por defecto y guarda su estado en este navegador. [Ajustes y voz incluida](2026-12-05-saved-settings-voice-design.md)
