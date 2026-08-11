const fs = require('fs')
const path = require('path')
const { Router } = require('express')
const bcrypt = require('bcryptjs')
const { z } = require('zod')
const prisma = require('../lib/prisma')
const { signToken } = require('../lib/jwt')
const { asyncRoute, HttpError } = require('../middleware/errorHandler')
const { requireAuth } = require('../middleware/auth.middleware')
const { uploadAvatar, AVATARS_DIR } = require('../middleware/upload')

const router = Router()

const registerSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(60),
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').max(72),
})

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
})

router.post(
  '/register',
  asyncRoute(async (req, res) => {
    const { name, email, password } = registerSchema.parse(req.body)

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new HttpError(409, 'Ya existe una cuenta con ese email')

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({ data: { name, email, passwordHash } })

    const token = signToken({ sub: user.id })
    res.status(201).json({ token, user: publicUser(user) })
  })
)

router.post(
  '/login',
  asyncRoute(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body)

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) throw new HttpError(401, 'Email o contraseña incorrectos')

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) throw new HttpError(401, 'Email o contraseña incorrectos')

    const token = signToken({ sub: user.id })
    res.json({ token, user: publicUser(user) })
  })
)

router.get(
  '/me',
  requireAuth,
  asyncRoute(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } })
    if (!user) throw new HttpError(404, 'Usuario no encontrado')
    res.json({ user: publicUser(user) })
  })
)

// POST /api/auth/avatar — multipart/form-data con un campo "avatar" (imagen).
// Reemplaza la foto de perfil: guarda el archivo nuevo, borra el anterior
// del disco si había, y actualiza el usuario.
router.post(
  '/avatar',
  requireAuth,
  (req, res, next) => {
    uploadAvatar.single('avatar')(req, res, (err) => {
      if (err) return next(new HttpError(400, err.message || 'No se pudo subir la imagen'))
      next()
    })
  },
  asyncRoute(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Falta el archivo de imagen (campo "avatar")')

    const previous = await prisma.user.findUnique({ where: { id: req.userId }, select: { avatarUrl: true } })

    const avatarUrl = `/uploads/avatars/${req.file.filename}`
    const user = await prisma.user.update({ where: { id: req.userId }, data: { avatarUrl } })

    if (previous?.avatarUrl) {
      const oldPath = path.join(AVATARS_DIR, path.basename(previous.avatarUrl))
      fs.unlink(oldPath, () => {}) // best-effort, no rompe la respuesta si falla
    }

    res.json({ user: publicUser(user) })
  })
)

module.exports = router
