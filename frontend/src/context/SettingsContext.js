// Preferencias de apariencia: tema (automático/claro/oscuro) y tamaño de
// letra. Se guardan en AsyncStorage y acá se resuelven en una paleta +
// escala de tipografía listas para usar — `useAppTheme()` es el hook que
// consumen las pantallas.
//
// Alcance actual: esto alimenta Configuración, Perfil, Inicio y la barra de
// pestañas. El resto de la app (editor 3D, catálogo, login/registro,
// bienvenida) todavía usa la paleta clara fija de theme.js — extender el
// tema dinámico ahí es un paso aparte (son ~15 archivos más de estilos) que
// se puede hacer a pedido.
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getPalette } from '../theme/palettes'
import { fonts as fontFamilies, radius, shadow } from '../theme/theme'
import { moderateScale } from '../theme/responsive'

const STORAGE_KEY = 'mosk_settings'

export const FONT_SIZES = [
  { value: 'small', label: 'Pequeño', scale: 0.88 },
  { value: 'medium', label: 'Medio', scale: 1 },
  { value: 'large', label: 'Grande', scale: 1.16 },
]

export const THEME_MODES = [
  { value: 'system', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

const DEFAULTS = { themeMode: 'system', fontSize: 'medium' }

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const systemScheme = useColorScheme()
  const [settings, setSettings] = useState(DEFAULTS)

  useEffect(() => {
    let active = true
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (active && raw) setSettings((s) => ({ ...s, ...JSON.parse(raw) }))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const persist = useCallback((next) => {
    setSettings(next)
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {})
  }, [])

  const setThemeMode = useCallback((themeMode) => persist({ ...settings, themeMode }), [settings, persist])
  const setFontSize = useCallback((fontSize) => persist({ ...settings, fontSize }), [settings, persist])

  // "Automático" sigue el tema del sistema operativo del celular.
  const scheme = settings.themeMode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : settings.themeMode

  const value = useMemo(() => {
    const colors = getPalette(scheme)
    const fontScale = FONT_SIZES.find((f) => f.value === settings.fontSize)?.scale ?? 1
    const type = {
      display: { fontFamily: fontFamilies.extraBold, fontSize: moderateScale(30) * fontScale, letterSpacing: -0.4 },
      title: { fontFamily: fontFamilies.extraBold, fontSize: moderateScale(20) * fontScale, letterSpacing: -0.2 },
      subtitle: { fontFamily: fontFamilies.semiBold, fontSize: moderateScale(14) * fontScale },
      body: { fontFamily: fontFamilies.medium, fontSize: moderateScale(14) * fontScale },
      label: { fontFamily: fontFamilies.bold, fontSize: moderateScale(12.5) * fontScale, letterSpacing: 0.2 },
      caption: { fontFamily: fontFamilies.semiBold, fontSize: moderateScale(11.5) * fontScale },
    }
    return {
      themeMode: settings.themeMode,
      fontSize: settings.fontSize,
      scheme,
      colors,
      type,
      fontScale,
      radius,
      shadow,
      fonts: fontFamilies,
      setThemeMode,
      setFontSize,
    }
  }, [settings, scheme, setThemeMode, setFontSize])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useAppTheme() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useAppTheme debe usarse dentro de <SettingsProvider>')
  return ctx
}
