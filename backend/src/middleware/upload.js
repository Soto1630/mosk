const fs = require('fs')
const path = require('path')
const multer = require('multer')

const AVATARS_DIR = path.join(__dirname, '..', '..', 'uploads', 'avatars')
fs.mkdirSync(AVATARS_DIR, { recursive: true })

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
const EXT_BY_MIME = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'image/heif': '.heif' }

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATARS_DIR),
  filename: (req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname) || '.jpg'
    cb(null, `${req.userId}-${Date.now()}${ext}`)
  },
})

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME.has(file.mimetype)) {
    return cb(new Error('Formato de imagen no soportado (usá JPG, PNG, WEBP o HEIC)'))
  }
  cb(null, true)
}

// Límite de 8MB — suficiente para una foto de perfil, evita subidas gigantes.
const uploadAvatar = multer({ storage, fileFilter, limits: { fileSize: 8 * 1024 * 1024 } })

module.exports = { uploadAvatar, AVATARS_DIR }
