const { Router } = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { asyncRoute } = require('../middleware/errorHandler')
const projects = require('../controllers/projects.controller')

const router = Router()

// Todas las rutas de proyectos requieren estar autenticado.
router.use(requireAuth)

router.get('/', asyncRoute(projects.list))
router.post('/', asyncRoute(projects.create))
router.get('/:id', asyncRoute(projects.getOne))
router.patch('/:id', asyncRoute(projects.rename))
router.delete('/:id', asyncRoute(projects.remove))
router.put('/:id/sync', asyncRoute(projects.sync))

module.exports = router
