# Mosk.space

Editor de interiores en 3D — versión **con backend** del proyecto original
`3Db/editor-3d` (que era solo-frontend, React + Vite + Three.js, con guardado
en `localStorage`).

Misma idea de producto (armar cuartos, amueblarlos desde un catálogo, ver el
resultado en 3D, calculadora de pintura, snap de puertas/ventanas a la pared),
pero repensada como una app cliente-servidor real:

```
┌───────────────────────────┐        HTTPS / JSON        ┌──────────────────────────┐
│   frontend/  (React Native)│  ───────────────────────▶  │   backend/  (Node.js)      │
│   Expo + @react-three/fiber│  ◀───────────────────────  │   Express + Prisma + MySQL  │
│   auth por JWT              │                             │   auth, proyectos, sync      │
└───────────────────────────┘                             └──────────────────────────┘
```

## Por qué esta arquitectura

- **Backend (Node.js + Express + Prisma + MySQL)**: cada usuario tiene cuenta
  propia y sus diseños quedan persistidos en una base de datos relacional de
  verdad, no en el `localStorage` de un navegador. `Prisma` modela
  `User → Project → Room → FurnitureItem` (ver `backend/prisma/schema.prisma`).
- **Frontend (React Native / Expo)**: mismo motor de render que el original
  (Three.js), pero para celular vía `@react-three/fiber` + `expo-gl`. La
  interacción se adapta a pantalla táctil: en vez de arrastrar objetos en el
  espacio 3D con el mouse, se selecciona tocando y se ajusta con controles
  (sliders, botones de paso) — así no compite con el gesto de orbitar la
  cámara.

## Cómo correr todo

1. **Backend** — ver [`backend/README.md`](backend/README.md):
   levantar MySQL, `npm install`, `npm run prisma:migrate`, `npm run dev`.
2. **Frontend** — ver [`frontend/README.md`](frontend/README.md):
   `npm install`, apuntar `app.json` a la IP de tu backend, `npx expo start`,
   abrir con Expo Go.

## Mapeo con el proyecto original (`3Db/editor-3d`)

| Original                                  | Acá                                                          |
|----------------------------------------------|-------------------------------------------------------------|
| `store.js` (zustand, sin persistencia real)    | `frontend/src/store/useStore.js` (mismo diseño) + `backend` (Prisma/MySQL) para persistir |
| `catalog.js`                                  | `frontend/src/catalog.js` (idéntico)                            |
| `Furniture.jsx` (geometría paramétrica)         | `frontend/src/components/scene/Furniture3D.js` (mismo código, funciona igual en nativo) |
| `Scene.jsx` / `RoomMesh`                        | `frontend/src/components/scene/Scene3D.js` / `RoomMesh3D.js`     |
| `TopBar.jsx`, `CatalogBar.jsx`, `Properties.jsx`, `RoomPanel.jsx` | Sus equivalentes en `frontend/src/components/` y `screens/EditorScreen.js` |
| `localStorage.setItem({rooms, furniture})` (botón Guardar) | `PUT /api/projects/:id/sync` (ver `backend/src/controllers/projects.controller.js`) |
| — (no había cuentas de usuario)                 | Login/registro con JWT (`backend/src/routes/auth.routes.js`, `frontend/src/context/AuthContext.js`) — cada usuario ve solo sus proyectos |
| — (un solo diseño)                              | `frontend/src/screens/ProjectsScreen.js` — varios proyectos por usuario |

## Estado de esta versión

Cubre el flujo completo: registro/login → listar/crear proyectos → editor 3D
(cuartos, catálogo de ~29 muebles, propiedades, calculadora de pintura) →
guardar contra la API → volver a abrir el proyecto y ver todo persistido.

Quedó fuera de este alcance inicial (se puede sumar después sin rediseñar
nada de lo hecho):
- Exportar imagen/JSON del diseño desde la app móvil.
- Selector de color personalizado (hoy son paletas fijas; RN no tiene un
  equivalente nativo al `<input type="color">` del navegador).
- Recuperación de contraseña / verificación de email.
- Compartir un proyecto entre varios usuarios (hoy es 1 dueño por proyecto).
