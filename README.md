# Mi Cultivo

Frontend React para registrar y consultar sesiones de desarrollo personal.

## Arranque local

1. Inicia [Cultivation API](../cultivation-api/README.md) con JDK 21 y Maven. Por defecto escucha en el puerto `8080`.
2. Con Node compatible con Vite y npm disponibles en la terminal, ejecuta `npm ci` y `npm run dev`.
3. Abre la URL local que imprime Vite. La interfaz usa el proxy de `/api` para acceder a Spring Boot. Puedes definir `API_PROXY_TARGET` en la terminal o en `.env.local` para cambiar el destino local.

`npm run build` comprueba los tipos y genera `dist/`. `npm run preview` sirve esa compilación localmente. Para servir `dist/` con otro servidor, configura las rutas de la aplicación con fallback a `index.html` y enruta `/api` a Spring Boot en el mismo origen.

## Mi Cultivo · fase 4

La interfaz consume el catálogo y las sesiones v2 de la API. El proxy de Vite debe apuntar a la versión actualizada. Usá una base separada para ensayos.

- **Calendario** permite fijar la zona IANA, confirmar la cobertura y planificar o cancelar descansos. La zona y la primera fecha de cobertura son permanentes. Si vas a restaurar un respaldo, hacelo antes de configurar una base vacía.
- **Cultivos** administra fichas, períodos y jornadas. Los cultivos sin sesiones también aparecen en Inicio. Los accesos rápidos conservan el UUID y la actividad.
- **Sesiones** usa versiones al editar y borrar. El efectivo se declara o se calcula con total y pausas conocidos. Una pausa vacía significa que se desconoce. Al corregir minutos, revisá su precisión. Los detalles muestran también la procedencia, los campos adicionales y los avisos.
- **Estadísticas** muestra el progreso, los días activos, la racha y las diferencias con las referencias declaradas. La API calcula el día de inicio en la zona del calendario. El historial incluye sesiones incompletas o futuras. El resumen solo agrega sesiones realizadas hasta hoy. Un día abierto sin actividad es provisional. La vista inicial abarca 14 días, pero la racha puede empezar antes.
- **Datos** incluye importación JSON con vista previa, respaldo, índice, restauración y exportación de una selección revisable. Los documentos y reportes pueden contener información privada. Consultá la [guía de importación](../cultivation-api/IMPORT.md) y la [de respaldos](../cultivation-api/BACKUP_RESTORE.md).

Con Node 26 ejecutá `node --test "tests/*.test.mjs"` y `npm run build`.

## Recursos visuales

Los cuatro paisajes se sirven desde `public/assets/world/` y se configuran en [catalog.ts](src/features/world/catalog.ts). El selector usa versiones WebP de 224 × 126 en `public/assets/world/thumbs/` con el mismo nombre. Solo se descarga el paisaje completo del ambiente seleccionado. Las especies se definen por separado en [treeCatalog.ts](src/features/cultivations/treeCatalog.ts). El catálogo identifica cada cultivo por UUID. Hasta que exista una asociación explícita, las tarjetas usan la ilustración neutral.

### Incorporar una especie

1. Guardá la miniatura y los sprites en `public/assets/trees/<id>/`. Usá rutas relativas a `public/assets/trees/`.
2. Agregá una entrada a `treeCatalog` con `id` estable, `label`, `thumbnail` y, cuando estén disponibles, `image` y `variants` (pares de `id` e `image`).
3. Ejecutá `node --test tests/treeCatalog.test.mjs` con Node 26 y `npm run build`. No hace falta modificar la tarjeta.

El componente [TreeArt](src/features/cultivations/TreeArt.tsx) admite `speciesId` y `variantId` opcionales. Intenta la variante explícita, el sprite base, el árbol neutral y por último un brote. La miniatura se reserva para el catálogo. El nombre de un cultivo nunca determina la especie.

El alcance y los flujos de verificación están en el [plan del MVP](AI/specs/02-implementacion-mvp.md).
