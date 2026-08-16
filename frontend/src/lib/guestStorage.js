// Persistencia local del diseño de un usuario invitado (sin cuenta). Vive en
// AsyncStorage del dispositivo, no en el backend — así, si el usuario cierra
// la app o la manda a segundo plano sin haber iniciado sesión, no pierde su
// cuarto. Se ofrece migrarlo a un proyecto real cuando se registra
// (ver ProjectsScreen + RegisterScreen).
import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'mosk_guest_design'

export const guestStorage = {
  // data: { name, rooms, furniture }
  save: (data) => AsyncStorage.setItem(KEY, JSON.stringify({ ...data, updatedAt: Date.now() })).catch(() => {}),
  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },
  clear: () => AsyncStorage.removeItem(KEY).catch(() => {}),
}

// Flag en memoria (no necesita persistir en disco: solo importa durante esta
// sesión de la app). Se prende justo después de iniciar sesión o crear una
// cuenta (LoginScreen / RegisterScreen), y ProjectsScreen lo consume una
// única vez al montar para ofrecer importar el diseño de invitado como
// proyecto — así, sea que el usuario ya tenía cuenta o se acaba de
// registrar, no pierde lo que armó antes de loguearse.
let pendingGuestImportFlag = false
export const markPendingGuestImport = () => {
  pendingGuestImportFlag = true
}
export const consumePendingGuestImport = () => {
  const v = pendingGuestImportFlag
  pendingGuestImportFlag = false
  return v
}
