# Estancia — Backend

API REST en **Node.js + Express**, con **Prisma** como ORM sobre **MySQL**.
Es el backend de la versión "con nube" del editor 3D de interiores original
(`3Db/editor-3d`, que era solo-frontend y guardaba todo en `localStorage`).

## Modelo de datos

```
User 1───N Project 1───N Room 1───N FurnitureItem
```

- **User**: cuenta con email/contraseña (hash con bcrypt).
- **Project**: un diseño guardado (equivalente a lo que antes era el JSON de `localStorage`).
- **Room**: un cuarto dentro del proyecto (ancho/largo/alto, posición, colores).
- **FurnitureItem**: un mueble dentro de un cuarto (tipo del catálogo, color, posición, rotación, escala).

Ver `prisma/schema.prisma` para el detalle exacto de columnas.

## Requisitos

- Node.js 18+
- Un servidor MySQL 8+ corriendo (local, Docker, o remoto)

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear la base de datos en MySQL (si no existe):

   ```sql
   CREATE DATABASE estancia CHARACTER SET utf8mb4;
   ```

   O con Docker, para levantar un MySQL local rápido:

   ```bash
   docker run --name estancia-mysql -e MYSQL_ROOT_PASSWORD=password \
     -e MYSQL_DATABASE=estancia -p 3306:3306 -d mysql:8
   ```

3. Copiar `.env.example` a `.env` y ajustar `DATABASE_URL`, `JWT_SECRET`, etc.:

   ```bash
   cp .env.example .env
   ```

4. Generar el cliente de Prisma y aplicar las migraciones (crea las tablas):

   ```bash
   npm run prisma:migrate -- --name init
   ```

5. Levantar el servidor en modo desarrollo (con recarga automática):

   ```bash
   npm run dev
   ```

   La API queda en `http://localhost:4000` (o el `PORT` que hayas definido).
   `GET /health` sirve para chequear que está viva.

   > Si la app móvil corre en un emulador/dispositivo físico, reemplazá
   > `localhost` por la IP de tu máquina en la red local al configurar
   > `API_URL` del lado del cliente (ver `frontend/README.md`).

## Endpoints

Todas las rutas de `/api/projects/*` requieren header `Authorization: Bearer <token>`.

### Auth (`/api/auth`)

| Método | Ruta        | Body                          | Descripción                     |
|--------|-------------|--------------------------------|----------------------------------|
| POST   | `/register` | `{ name, email, password }`    | Crea cuenta, devuelve `{token,user}` |
| POST   | `/login`    | `{ email, password }`          | Devuelve `{token,user}`          |
| GET    | `/me`       | —                               | Usuario autenticado actual        |

### Proyectos (`/api/projects`)

| Método | Ruta            | Body                       | Descripción                                   |
|--------|-----------------|-----------------------------|------------------------------------------------|
| GET    | `/`             | —                           | Lista de proyectos del usuario                  |
| POST   | `/`             | `{ name? }`                 | Crea proyecto (con un cuarto "Sala" inicial)    |
| GET    | `/:id`          | —                           | Proyecto completo (`rooms` + `furniture`)       |
| PATCH  | `/:id`          | `{ name }`                  | Renombrar                                       |
| DELETE | `/:id`          | —                           | Eliminar (borra cuartos/muebles en cascada)     |
| PUT    | `/:id/sync`     | `{ rooms, furniture }`      | Reemplaza cuartos/muebles del proyecto entero   |

`PUT /:id/sync` es el equivalente al botón **"Guardar"** del editor original:
el cliente arma el estado completo del proyecto (todos los cuartos y muebles,
con los mismos ids que ya tenían) y el servidor hace upsert/borrado en una
sola transacción. Los ids de cuartos y muebles se generan del lado del
cliente (uuid) para que se puedan sincronizar de forma idempotente.

## Scripts

| Script                   | Qué hace                                  |
|---------------------------|--------------------------------------------|
| `npm run dev`              | Servidor con recarga automática             |
| `npm start`                | Servidor en modo producción                 |
| `npm run prisma:generate`  | Regenera el cliente de Prisma               |
| `npm run prisma:migrate`   | Crea/aplica una migración                   |
| `npm run prisma:studio`    | UI web para inspeccionar la base de datos   |
