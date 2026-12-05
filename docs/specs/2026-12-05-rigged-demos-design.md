# Técnica articulada y Hard Dance

Se audita v8 completa con seis muestras distribuidas en cada ciclo y una muestra de plancha estática. Las medidas de la auditoría se toman sobre 120 muestras de los puntos del modelo v8. Sergio revisa los resultados como usuario final y Codex implementa y verifica.

| ID | Criterio | Evidencia |
|---|---|---|
| RIG-1 | Longitudes constantes de muslos, pantorrillas, brazos y antebrazos en referencias e interpolaciones. Rodillas en el lado de flexión anatómica en perfil. Apoyos declarados se mantienen en su superficie. | `motion.mjs`, pruebas de geometría y capturas antes/después |
| RIG-2 | Marcha, silla, sentadilla, bisagra, puente, extensión, rodilla con mano contraria y bird dog tienen siluetas legibles a 320/390 px. Perfil o tres cuartos para levantar la rodilla y mostrar contactos. El dibujo conserva pausas y movimiento reducido. | Hojas de contacto a 320/390 px y humo nativo |
| HARD-1 | Hard Dance opcional. Bombo a 150 BPM con transitorio y cuerpo grave, bajo a contratiempo y lead original con variaciones de frase. Pico máximo de 0,28. Las pistas v8 conservan su síntesis. | PCM de Chromium, pruebas Node y de fases |
| OFF-1 | Caché y pie v9. Actualización desde v8 sin perder peso, historial ni plan. Demos, guía y Hard Dance disponibles sin conexión. | `tests/browser-upgrade.mjs` y humo |

La guía sigue siendo relativa. Para identificar los orificios de la Fostoy 9 en 1 hace falta la leyenda o el manual de esa unidad. Las instrucciones y duraciones se conservan. La ilustración es original.

## Decisiones de representación

Interpolar controles y resolver articulaciones en cada muestra preserva las proporciones y los apoyos. La marcha se ilustra con pasos cortos de perfil. La plancha permanece fija. Si falta evidencia para representar un movimiento, se conserva la indicación textual y se prefiere una pose de técnica.

Las referencias de postura sirvieron para revisar el apoyo de talones y el gesto de sentarse, la extensión de cadera y la oposición brazo-pierna. [NHS · Fuerza](https://www.nhs.uk/live-well/exercise/strength-exercises/) · [UCLH · Fuerza y equilibrio](https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/home-exercises-improve-strength-and-balance-following-hospital-admission) · [Mayo Clinic · Abdomen y estabilización](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851)
