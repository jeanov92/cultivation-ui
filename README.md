# Mi Cultivo

Frontend React para registrar y consultar sesiones de desarrollo personal.

## Arranque local

1. Inicia [Cultivation API](../cultivation-api/README.md) con JDK 21 y Maven. Por defecto escucha en el puerto `8080`.
2. Con Node compatible con Vite y npm disponibles en la terminal, ejecuta `npm ci` y `npm run dev`.
3. Abre la URL local que imprime Vite. La interfaz usa el proxy de `/api` para acceder a Spring Boot. Puedes definir `API_PROXY_TARGET` en la terminal o en `.env.local` para cambiar el destino local.

`npm run build` comprueba los tipos y genera `dist/`. `npm run preview` sirve esa compilación localmente. Para servir `dist/` con otro servidor, configura las rutas de la aplicación con fallback a `index.html` y enruta `/api` a Spring Boot en el mismo origen.

## Recursos visuales

Los cuatro paisajes se sirven desde `public/assets/world/` y se configuran en [catalog.ts](src/features/world/catalog.ts). Para incorporar un sprite, colócalo en `public/assets/trees/` y agrega su ruta pública en la propiedad `image` de la entrada correspondiente en el catálogo. La silueta provisional se muestra cuando falta el sprite o falla su carga. El catálogo permite asignar una representación por nombre exacto de cultivo y elige una silueta estable para los demás.

El alcance y los flujos de verificación están en el [plan del MVP](AI/specs/02-implementacion-mvp.md).
