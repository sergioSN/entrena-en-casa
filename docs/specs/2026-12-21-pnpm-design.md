# Entrena en casa con pnpm

## Problema

Las pruebas de rutinas usan el ejecutor de Node y la guía presupone npm.

## Alcance y diseño

Conservar el funcionamiento sin conexión y los recursos de entrenamiento.
Fijar `pnpm@10.34.10` en `package.json` y versionar un único bloqueo por manifiesto.
Registrar una instalación vacía y mantener node --test como ejecutor. El cambio se limita a las herramientas de desarrollo y compilación.

## Casos límite y alternativas

Una instalación con bloqueo congelado debe rechazar dependencias sin registrar.
Descartamos mantener dos bloqueos porque podrían resolver versiones distintas.
Un manifiesto vacío también debe declarar el gestor aunque el instalador no exija un bloqueo.

## Decisiones pendientes

Ninguna de producto. El responsable del repositorio decide la publicación por separado.

## Aceptación

- A1 · Verificar la versión fijada y ejecutar `pnpm install --frozen-lockfile` en `.` sin modificar el bloqueo.
- A2 · Comparar con la base mediante pnpm test, sintaxis de app.mjs y sw.js y prueba de recarga bajo una subruta.
- H1 · Seleccionar una rutina, pausarla y reanudarla sin conexión.
