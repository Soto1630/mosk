// Middleware de error centralizado. Los controladores llaman a next(err) o
// dejan que un throw dentro de un handler async (envuelto en `asyncRoute`)
// llegue hasta acá.
function errorHandler(err, req, res, _next) {
  console.error(err)

  if (err.status) {
    return res.status(err.status).json({ error: err.message })
  }

  // Error de validación de Zod
  if (err.name === 'ZodError') {
    return res.status(400).json({ error: 'Datos inválidos', details: err.issues })
  }

  // Prisma: violación de restricción única (ej. email duplicado)
  if (err.code === 'P2002') {
    return res.status(409).json({ error: `Ya existe un registro con ese ${err.meta?.target ?? 'valor'}` })
  }

  // Prisma: registro no encontrado
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Recurso no encontrado' })
  }

  return res.status(500).json({ error: 'Error interno del servidor' })
}

// Envuelve un handler async para que sus rechazos caigan en errorHandler
// en vez de colgar el request (Express 4 no soporta async handlers nativamente).
const asyncRoute = (fn) => (req, res, next) => fn(req, res, next).catch(next)

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

module.exports = { errorHandler, asyncRoute, HttpError }
