# Inicio directo y diseño de Entrena en casa

La navegación de Inicio desde v17 se describe en [Inicio por recorridos](2026-12-05-neutral-home-design.md).

Sergio señaló que Inicio tenía demasiada información, y que ni los colores ni
los iconos le convencían. El diseño deja elegir 5, 15 o 30 minutos y empezar
sin abrir ningún menú. El resto sigue disponible en filas claras y plegadas.

- UX-1: duración y botón Empezar quedan visibles sin desplazamiento, incluso a
  320 × 640 y a 390 × 844. Plan, progreso y ajustes están plegados de inicio.
- UX-2: Ajustar rutina reúne zona, nivel, tabla, música, peso y vista previa. Se
  muestra un resumen breve de los ajustes activos sin tener que abrir la fila.
  El plan aún puede preparar una sesión; un botón permite volver a rutina libre.
- UX-3: una sola tinta azul para los estados activos, negros azulados y fondo
  claro. Iconos de trazo uniforme con etiquetas, foco visible y botones de al
  menos 44 px. Sin fondos decorativos ni iconos usados como sustituto del texto.
- UX-4: no cambia el modelo local ni se borra progreso al actualizar. La
  instalación soporta la caché nueva y mantiene 5/15/30 min, música y tabla.

Pruebas: `tests/browser-smoke.mjs` (UX-1 a UX-3 y regresiones) y
`tests/browser-upgrade.mjs` (UX-4 y actualización v1–v6 a v7).
Responsable de presentación: Dot. El usuario decide ampliaciones posteriores;
sin decisiones bloqueantes. No se toca el motor de rutinas.

La cabecera de Inicio incluye el icono «Compartir app» con un objetivo táctil de al menos 44 × 44 px. Compartir y Empezar se ven al abrir en 320 × 640 y 390 × 844 px, con Ayuda plegada. [Criterios de compartir](2026-12-05-weight-and-music-design.md)
