# Mi Cultivo

Frontend React para registrar y consultar sesiones de desarrollo personal.

## Arranque local

1. Inicia [Cultivation API](../cultivation-api/README.md) con JDK 21 y Maven. Por defecto escucha en el puerto `8080`.
2. Con Node compatible con Vite y npm disponibles en la terminal, ejecuta `npm ci` y `npm run dev`.
3. Abre la URL local que imprime Vite. La interfaz usa el proxy de `/api` para acceder a Spring Boot. Puedes definir `API_PROXY_TARGET` en la terminal o en `.env.local` para cambiar el destino local.

`npm run build` comprueba los tipos y genera `dist/`. `npm run preview` sirve esa compilación localmente. Para servir `dist/` con otro servidor, configura las rutas de la aplicación con fallback a `index.html` y enruta `/api` a Spring Boot en el mismo origen.

## Registro rápido

Inicio muestra hasta cuatro pares distintos de cultivo y actividad, ordenados por fecha descendente y luego por identificador descendente. Cada acceso abre el alta con esos dos campos editables. La fecha se inicializa en el día local. La duración y las notas quedan vacías. El envío ocurre al guardar. Con el historial vacío sigue disponible Nueva sesión.

## Resúmenes de Inicio

La lista de sesiones de la API alimenta los cultivos y los resúmenes. Al volver a Inicio tras guardar, editar o eliminar una sesión se actualiza la consulta. El día local se revisa a medianoche y cuando cambia la visibilidad de la página.

- **Actividad reciente** muestra hasta tres sesiones con fecha igual o anterior a hoy. En caso de empate aparece primero el identificador más alto. Las sesiones futuras siguen disponibles en el historial.
- **Tu ritmo semanal** suma minutos efectivos de lunes a domingo, sin fechas futuras. Se considera que cada sesión guardada representa tiempo completado sin pausas. Se cuenta una sola vez cada identificador. El detalle diario muestra los minutos por cultivo incluso sin distinguir los colores.
- **Constancia** cuenta fechas locales consecutivas con al menos una sesión de duración positiva. Si hoy todavía no hay actividad, la racha puede continuar desde ayer. Un día completo sin actividad interrumpe la racha. El calendario muestra los últimos catorce días, incluido hoy. La racha puede ser mayor.

La API no proporciona hora, estado ni pausas. Los [cálculos](src/features/statistics/statistics.ts) usan los minutos registrados. Los niveles y etapas de crecimiento quedan pendientes de definición.

Para comprobar los selectores, el catálogo y las estadísticas con Node 26, ejecutá `node --test tests/*.test.mjs`.

## Recursos visuales

Los cuatro paisajes se sirven desde `public/assets/world/` y se configuran en [catalog.ts](src/features/world/catalog.ts). El selector usa versiones WebP de 224 × 126 en `public/assets/world/thumbs/` con el mismo nombre. Solo se descarga el paisaje completo del ambiente seleccionado. Las especies se definen por separado en [treeCatalog.ts](src/features/cultivations/treeCatalog.ts). El historial identifica los cultivos por nombre y proporciona sus actividades. Hasta que exista una asociación explícita, las tarjetas usan la ilustración neutral.

### Incorporar una especie

1. Guardá la miniatura y los sprites en `public/assets/trees/<id>/`. Usá rutas relativas a `public/assets/trees/`.
2. Agregá una entrada a `treeCatalog` con `id` estable, `label`, `thumbnail` y, cuando estén disponibles, `image` y `variants` (pares de `id` e `image`).
3. Ejecutá `node --test tests/treeCatalog.test.mjs` con Node 26 y `npm run build`. No hace falta modificar la tarjeta.

El componente [TreeArt](src/features/cultivations/TreeArt.tsx) admite `speciesId` y `variantId` opcionales. Intenta la variante explícita, el sprite base, el árbol neutral y por último un brote. La miniatura se reserva para el catálogo. El nombre de un cultivo nunca determina la especie.

El alcance y los flujos de verificación están en el [plan del MVP](AI/specs/02-implementacion-mvp.md).
