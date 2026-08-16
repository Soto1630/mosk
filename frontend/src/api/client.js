// Cliente HTTP hacia el backend (Node.js + Express + Prisma + MySQL).
// Todas las funciones de acá devuelven directamente el `data` de la
// respuesta, y lanzan un Error con el mensaje del backend si algo falla.
import axios from 'axios'
import Constants from 'expo-constants'
import * as SecureStore from 'expo-secure-store'

const TOKEN_KEY = 'mosk_token'

// La URL de la API se toma de app.json > expo.extra.apiUrl. En desarrollo,
// si probás desde un dispositivo físico o un emulador, reemplazá
// "localhost" por la IP de tu máquina en la red local (localhost dentro del
// emulador/dispositivo no apunta a tu PC). Ver frontend/README.md.
const API_URL = Constants.expoConfig?.extra?.apiUrl ?? 'http://localhost:4000/api'

// Host sin el sufijo "/api" — lo necesitamos para armar la URL completa de
// archivos servidos como estáticos (avatares), que cuelgan de la raíz
// ("/uploads/...") y no de "/api".
export const API_HOST = API_URL.replace(/\/api\/?$/, '')

// El backend guarda avatarUrl como ruta relativa ("/uploads/avatars/x.jpg");
// esto arma la URL completa para pasarle a <Image>.
export const resolveMediaUrl = (relativeUrl) => (relativeUrl ? `${API_HOST}${relativeUrl}` : null)

export const api = axios.create({ baseURL: API_URL, timeout: 15000 })

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || err.message || 'Error de red'
    return Promise.reject(new Error(message))
  }
)

export const tokenStorage = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (token) => SecureStore.setItemAsync(TOKEN_KEY, token),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
}

// ----- Auth -----
export const authApi = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }).then((r) => r.data),
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  // `asset` es lo que devuelve expo-image-picker: { uri, mimeType?, fileName? }
  uploadAvatar: (asset) => {
    const uri = asset.uri
    const ext = (asset.mimeType?.split('/')[1] || uri.split('.').pop() || 'jpg').toLowerCase()
    const form = new FormData()
    form.append('avatar', {
      uri,
      name: asset.fileName || `avatar.${ext}`,
      type: asset.mimeType || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
    })
    return api.post('/auth/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data)
  },
}

// ----- Proyectos -----
export const projectsApi = {
  list: () => api.get('/projects').then((r) => r.data.projects),
  create: (name) => api.post('/projects', name ? { name } : {}).then((r) => r.data),
  get: (id) => api.get(`/projects/${id}`).then((r) => r.data),
  rename: (id, name) => api.patch(`/projects/${id}`, { name }).then((r) => r.data),
  remove: (id) => api.delete(`/projects/${id}`),
  sync: (id, payload) => api.put(`/projects/${id}/sync`, payload).then((r) => r.data),
}
