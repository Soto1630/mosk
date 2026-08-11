const { z } = require('zod')
const prisma = require('../lib/prisma')
const { HttpError } = require('../middleware/errorHandler')

// ---- Validación de payloads ----

const roomSchema = z.object({
  id: z.string().min(1), // generado en el cliente (uuid), se preserva para poder sincronizar
  name: z.string().trim().min(1).max(40).default('Cuarto'),
  x: z.number(),
  z: z.number(),
  width: z.number().min(1).max(30),
  length: z.number().min(1).max(30),
  height: z.number().min(1).max(6),
  wallColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  floorColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
})

const furnitureSchema = z.object({
  id: z.string().min(1),
  roomId: z.string().min(1),
  type: z.string().min(1).max(40),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  position: z.object({ x: z.number(), y: z.number(), z: z.number() }),
  rotationY: z.number(),
  scale: z.number().min(0.1).max(10),
})

const syncSchema = z.object({
  rooms: z.array(roomSchema).min(1, 'El proyecto necesita al menos un cuarto'),
  furniture: z.array(furnitureSchema),
})

const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
})

const renameProjectSchema = z.object({
  name: z.string().trim().min(1).max(60),
})

// ---- Helpers de forma (DB <-> forma que espera el cliente, igual a store.js) ----

const roomToClient = (room) => ({
  id: room.id,
  name: room.name,
  x: room.x,
  z: room.z,
  width: room.width,
  length: room.length,
  height: room.height,
  wallColor: room.wallColor,
  floorColor: room.floorColor,
})

const furnitureToClient = (item) => ({
  id: item.id,
  roomId: item.roomId,
  type: item.type,
  color: item.color,
  position: { x: item.posX, y: item.posY, z: item.posZ },
  rotationY: item.rotationY,
  scale: item.scale,
})

// Verifica que el proyecto exista y pertenezca al usuario autenticado.
async function requireOwnProject(projectId, userId) {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project || project.userId !== userId) {
    throw new HttpError(404, 'Proyecto no encontrado')
  }
  return project
}

// GET /api/projects — lista liviana para la pantalla "Mis proyectos"
async function list(req, res) {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
    include: { _count: { select: { rooms: true } } },
  })

  res.json({
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      roomCount: p._count.rooms,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    })),
  })
}

// POST /api/projects — crea un proyecto con un cuarto inicial ("Sala"),
// igual al estado inicial de useStore en el proyecto original.
async function create(req, res) {
  const { name } = createProjectSchema.parse(req.body ?? {})

  const project = await prisma.project.create({
    data: {
      name: name || 'Nuevo diseño',
      userId: req.userId,
      rooms: { create: [{ name: 'Sala', x: 0, z: 0, width: 6, length: 5, height: 2.7 }] },
    },
    include: { rooms: { include: { furniture: true } } },
  })

  res.status(201).json({
    id: project.id,
    name: project.name,
    rooms: project.rooms.map(roomToClient),
    furniture: project.rooms.flatMap((r) => r.furniture.map(furnitureToClient)),
  })
}

// GET /api/projects/:id — proyecto completo (cuartos + muebles) listo para
// hidratar el store de zustand en el cliente.
async function getOne(req, res) {
  await requireOwnProject(req.params.id, req.userId)

  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { rooms: { include: { furniture: true }, orderBy: { createdAt: 'asc' } } },
  })

  res.json({
    id: project.id,
    name: project.name,
    updatedAt: project.updatedAt,
    rooms: project.rooms.map(roomToClient),
    furniture: project.rooms.flatMap((r) => r.furniture.map(furnitureToClient)),
  })
}

// PATCH /api/projects/:id — renombrar
async function rename(req, res) {
  await requireOwnProject(req.params.id, req.userId)
  const { name } = renameProjectSchema.parse(req.body)

  const project = await prisma.project.update({ where: { id: req.params.id }, data: { name } })
  res.json({ id: project.id, name: project.name })
}

// DELETE /api/projects/:id
async function remove(req, res) {
  await requireOwnProject(req.params.id, req.userId)
  await prisma.project.delete({ where: { id: req.params.id } })
  res.status(204).send()
}

// PUT /api/projects/:id/sync — reemplaza cuartos y muebles del proyecto en
// una transacción. Es el equivalente en red del botón "Guardar" del editor
// original (que hacía localStorage.setItem({ rooms, furniture })), pero acá
// queda persistido en MySQL y ligado al usuario dueño del proyecto.
//
// Estrategia: upsert de cada cuarto/mueble por su id (generado en el
// cliente), y borrado de lo que ya no está en el payload. Así movimientos,
// ediciones y altas/bajas se sincronizan con una sola llamada, sin necesitar
// un endpoint de red por cada drag del mouse.
async function sync(req, res) {
  const project = await requireOwnProject(req.params.id, req.userId)
  const { rooms, furniture } = syncSchema.parse(req.body)

  const roomIds = new Set(rooms.map((r) => r.id))
  for (const item of furniture) {
    if (!roomIds.has(item.roomId)) {
      throw new HttpError(400, `El mueble ${item.id} referencia un cuarto que no está en el payload`)
    }
  }

  await prisma.$transaction(async (tx) => {
    const existingRooms = await tx.room.findMany({ where: { projectId: project.id }, select: { id: true } })
    const existingRoomIds = existingRooms.map((r) => r.id)
    const staleRoomIds = existingRoomIds.filter((id) => !roomIds.has(id))
    if (staleRoomIds.length) {
      // El cascade del schema borra también los muebles de esos cuartos.
      await tx.room.deleteMany({ where: { id: { in: staleRoomIds } } })
    }

    for (const room of rooms) {
      await tx.room.upsert({
        where: { id: room.id },
        create: { ...room, projectId: project.id },
        update: {
          name: room.name,
          x: room.x,
          z: room.z,
          width: room.width,
          length: room.length,
          height: room.height,
          wallColor: room.wallColor,
          floorColor: room.floorColor,
        },
      })
    }

    const existingFurniture = await tx.furnitureItem.findMany({
      where: { room: { projectId: project.id } },
      select: { id: true },
    })
    const incomingFurnitureIds = new Set(furniture.map((f) => f.id))
    const staleFurnitureIds = existingFurniture
      .map((f) => f.id)
      .filter((id) => !incomingFurnitureIds.has(id))
    if (staleFurnitureIds.length) {
      await tx.furnitureItem.deleteMany({ where: { id: { in: staleFurnitureIds } } })
    }

    for (const item of furniture) {
      await tx.furnitureItem.upsert({
        where: { id: item.id },
        create: {
          id: item.id,
          roomId: item.roomId,
          type: item.type,
          color: item.color,
          posX: item.position.x,
          posY: item.position.y,
          posZ: item.position.z,
          rotationY: item.rotationY,
          scale: item.scale,
        },
        update: {
          roomId: item.roomId,
          type: item.type,
          color: item.color,
          posX: item.position.x,
          posY: item.position.y,
          posZ: item.position.z,
          rotationY: item.rotationY,
          scale: item.scale,
        },
      })
    }

    // Toca updatedAt del proyecto aunque no haya cambiado ningún campo propio.
    await tx.project.update({ where: { id: project.id }, data: { updatedAt: new Date() } })
  })

  res.json({ ok: true, syncedAt: new Date().toISOString() })
}

module.exports = { list, create, getOne, rename, remove, sync }
