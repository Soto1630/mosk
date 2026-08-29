# Mosk.space — App móvil (React Native / Expo)

Editor de interiores en 3D para celular, hecho con **Expo + React Native**
y `@react-three/fiber` (React Three Fiber) sobre `expo-gl`. Es la versión
móvil del editor original (`3Db/editor-3d`, hecho en React web), ahora
conectada a un backend propio (ver `../backend`).

## Qué cambia respecto al editor web original

| Original (web)                                   | Esta app (móvil)                                                |
|-----------------------------------------------------|---------------------------------------------------------------------|
| Guardado en `localStorage` del navegador             | Guardado en MySQL vía API, por usuario (login con email/contraseña)  |
| Arrastrar muebles/cuartos con el mouse                | Se selecciona tocando; mover/rotar es con botones y sliders en el panel de propiedades (evita el choque de gestos con la órbita de cámara en pantalla táctil) |
| Un solo diseño                                        | Varios proyectos guardados, listados en la pantalla "Mis proyectos"  |
| Exportar PNG / JSON                                    | No incluido en esta primera versión (se puede agregar con `react-native-view-shot` / `expo-sharing`) |
| Vista 2D / 3D, catálogo, calculadora de pintura, snap de puertas/ventanas a la pared | Igual que el original |

## Requisitos

- Node.js 18+
- La app **Expo Go** en tu celular (Android/iOS), o un emulador
- El backend corriendo (ver `../backend/README.md`) y accesible desde tu celular

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Configurar la URL de la API en `app.json` → `expo.extra.apiUrl`. Si vas a
   probar desde tu celular físico con Expo Go, `localhost` no sirve (apunta
   al celular, no a tu PC): usá la IP de tu computadora en la red local, por
   ejemplo:

   ```json
   "extra": { "apiUrl": "http://192.168.1.50:4000/api" }
   ```

   (Podés ver tu IP local con `ipconfig` en Windows, buscá "Dirección IPv4".)

3. Levantar el bundler de Expo:

   ```bash
   npx expo start
   ```

   Escaneá el código QR con la app **Expo Go** (Android) o la cámara (iOS),
   o presioná `a` / `i` en la terminal para abrir un emulador.

## Estructura

```
src/
├── api/client.js         # cliente axios + manejo de token (expo-secure-store)
├── context/AuthContext.js  # sesión de usuario (login/registro/logout)
├── store/useStore.js      # estado del editor (zustand) — cuartos, muebles, selección
├── catalog.js            # catálogo de muebles (idéntico al original)
├── theme/theme.js         # colores/espaciados compartidos
├── components/
│   ├── TopBar.js           # barra superior del editor
│   ├── CatalogSheet.js       # hoja de catálogo (agregar mueble)
│   ├── PropertiesPanel.js    # panel del mueble seleccionado
│   ├── RoomPanel.js         # panel de cuartos + calculadora de pintura
│   └── scene/
│       ├── Scene3D.js        # luces, grilla, cámara 2D/3D, OrbitControls
│       ├── RoomMesh3D.js      # piso + paredes de un cuarto
│       └── Furniture3D.js     # geometría paramétrica de cada mueble
└── screens/
    ├── LoginScreen.js / RegisterScreen.js
    ├── ProjectsScreen.js       # lista de proyectos del usuario
    └── EditorScreen.js        # pantalla del editor (Canvas + paneles)
```

## Notas técnicas

- `@react-three/fiber` y `@react-three/drei` tienen "entry points" nativos
  (campo `"react-native"` en su `package.json`) que Metro resuelve
  automáticamente — el mismo `import { Canvas } from '@react-three/fiber'`
  funciona en web y en nativo, sin cambiar imports.
- El `Canvas` nativo usa `expo-gl` por debajo para crear el contexto WebGL
  sobre una `GLView`.
- El guardado ("💾 Guardar" en la barra superior) llama a
  `PUT /api/projects/:id/sync` con **todo** el estado del proyecto (cuartos +
  muebles) en una sola request — no hay una llamada de red por cada cambio
  chiquito, para no saturar la conexión móvil.
