const jwt = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

if (!SECRET) {
  throw new Error('Falta JWT_SECRET en las variables de entorno (ver .env.example)')
}

const signToken = (payload) => jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN })

const verifyToken = (token) => jwt.verify(token, SECRET)

module.exports = { signToken, verifyToken }
