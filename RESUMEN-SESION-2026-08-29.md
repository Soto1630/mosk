# Resumen de sesión — 2026-08-29

Repos tocados: `estancia-app` (este repo) y `mosk-backoffice` (`C:\Users\sotoe\mosk-backoffice`).

## 1. Verificación inicial
Backend, MySQL y Expo corriendo bien. Revisión de `frontend/orbita.md` (doc de estado de una sesión previa) para entender un bug pendiente de la cámara del editor 3D.

## 2. Bug de cámara (orbitar + pellizco)
Causa: dos sistemas de gestos nativos separados (RNGH para el pellizco, el Responder System de React Native para `OrbitControls`) peleaban por los mismos dedos. Arreglado unificando todo el control de cámara bajo `react-native-gesture-handler` (`Gesture.Pan` + `Gesture.Pinch` simultáneos), sacando a `OrbitControls` del manejo de touch por completo (`EditorScreen.js`, `Scene3D.js`, `useStore.js`), cuidando que no compita con arrastrar muebles.

## 3. Rediseño visual (verde de marca + minimalismo Apple)
- Verde turquesa cálido unificado en claro/oscuro (`#5BCD9D` fill / `#1F7A54` texto — reemplaza al `#7CDCB2` original), aplicado a toda la app (botones, modales, Login/Register/Welcome/Perfil).
- Tab bar rediseñada: dock con gradiente de marca, píldora blanca animada, íconos blanco→negro.
- TopBar del editor: título del proyecto más grande, switch 2D/3D animado, botón de menú con gradiente.
- Logo M integrado en TopBar, Welcome y Configuración; "Mosk" salió del editor y ahora vive en Configuración.
- Botones +/- de zoom eliminados (redundantes con el pellizco).

## 4. Tiendas → grilla de 2 columnas + ficha de producto
- Tarjetas: foto centrada, corazón de favoritos, nombre truncado, precio+tienda abajo, sin botón CTA — la tarjeta entera es tocable, con pop de escala al presionar.
- Nueva pantalla `ProductDetailScreen.js`: preview de marca (40% de pantalla), fotos placeholder, colores, especificaciones, mini tarjeta de contacto flotante con el botón real de "Agregar al cuarto".

## 5. Mapeo para fusión de backends
Documento `mosk-backoffice/MAPEO-FUSION-BACKENDS.md` (4 partes): mapeo completo del backend real de la app móvil (schema, endpoints, auth), inferencia de lo que espera el frontend del backoffice (que no tiene backend propio todavía), comparación/plan de fusión por dominio, y detalle de qué guarda el usuario final (cuenta, favoritos —no implementado—, diseños) con las dependencias del catálogo estático a resolver.

## 6. Rename de proyectos → "Mosk.space"
`package.json` y README de frontend/backend/backoffice actualizados, README nuevo creado para el backoffice, texto de permiso de fotos y log de arranque del backend actualizados. Sin tocar `expo.name`, `expo.slug`, ni referencias "mosc" (a pedido explícito).

---

## Pendiente / abierto
- Confirmar si "espacios/reservas/disponibilidad" sigue siendo parte del plan del backoffice (no hay rastro de eso en el código actual, que es 100% catálogo de productos).
- Probar en dispositivo real los cambios de gestos y diseño de esta sesión — no se pudo verificar en vivo en ningún momento.
