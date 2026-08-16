// Envoltorio fino sobre expo-haptics: en algunos dispositivos/plataformas
// (web, ciertos Android) puede no estar soportado, así que cada llamada
// queda protegida y en silencio si falla.
import * as Haptics from 'expo-haptics'

const safe = (fn) => {
  try {
    fn()
  } catch {
    /* dispositivo sin soporte de haptics; no rompe la interacción */
  }
}

export const haptics = {
  tap: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: () => safe(() => Haptics.selectionAsync()),
  success: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}
