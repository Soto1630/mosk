require('dotenv').config()
const path = require('path')
const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth.routes')
const projectRoutes = require('./routes/projects.routes')
const { errorHandler } = require('./middleware/errorHandler')

const app = express()

const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((o) => o.trim())
app.use(cors({ origin: allowedOrigins.includes('*') ? true : allowedOrigins }))
app.use(express.json({ limit: '2mb' }))

app.get('/health', (req, res) => res.json({ ok: true, service: 'estancia-backend' }))

// Archivos subidos (avatares) servidos como estáticos, ej.
// GET /uploads/avatars/<archivo> — público, no requiere auth para leerlos
// (son fotos de perfil, no datos sensibles).
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))
app.use(errorHandler)

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Estancia API escuchando en http://localhost:${PORT}`)
})
