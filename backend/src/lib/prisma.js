const { PrismaClient } = require('@prisma/client')

// Instancia única de PrismaClient reutilizada en toda la app (evitar abrir
// una conexión nueva por request, y evitar múltiples instancias en dev con
// --watch, que agotarían el pool de conexiones de MySQL).
const prisma = new PrismaClient()

module.exports = prisma
