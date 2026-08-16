// Paletas para el sistema de Configuración (ver context/SettingsContext.js):
// solo claro/oscuro/automático. La base "Menta y cielo" (celeste + verde
// menta) es la misma que ya usaba toda la app.
//
// El color de selección (`primary`/`primaryDark`/`primarySoft` — el que usan
// los estados "seleccionado": radio, pestaña activa, fila resaltada, etc.)
// ya no es elegible por el usuario: en claro sigue siendo el celeste de
// siempre, y en oscuro es el gris neutro que antes era la opción "Completo"
// de daltonismo (acromatopsia) — pedido explícito, para que el oscuro no
// dependa de matiz.

const LIGHT_BASE = {
  bg: '#F8FBFA',
  bgTop: '#FFFFFF',
  bgBottom: '#E9F6F1',
  surface: '#E0F1F5',
  surfaceAlt: '#D7EEF3',
  surfaceGlass: 'rgba(224,241,245,0.72)',
  border: 'rgba(38,51,47,0.08)',
  borderStrong: 'rgba(38,51,47,0.16)',
  text: '#26332F',
  textMuted: '#5C6B66',
  textFaint: '#8B9994',
  onPrimary: '#ffffff',
  accent: '#55C0DE',
  mint: '#7ED9B8',
  sky: '#55C0DE',
  danger: '#DC4C4C',
  dangerSoft: 'rgba(220,76,76,0.12)',
  success: '#2F9C74',
  successSoft: 'rgba(126,217,184,0.28)',
  gold: '#e8c368',
}

const DARK_BASE = {
  // Gris neutro anclado en #232323 (pedido explícito) en vez del tinte
  // verdoso que tenía antes.
  bg: '#232323',
  bgTop: '#282828',
  bgBottom: '#1B1B1B',
  // Un paso de contraste que se note contra el fondo (#232323) sin dejar de
  // ser el mismo gris neutro.
  surface: '#333333',
  surfaceAlt: '#3D3D3D',
  surfaceGlass: 'rgba(51,51,51,0.78)',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#F2F2F2',
  textMuted: '#ABABAB',
  textFaint: '#757575',
  onPrimary: '#ffffff',
  accent: '#7ED9B8',
  mint: '#7ED9B8',
  sky: '#55C0DE',
  danger: '#FF7A7A',
  dangerSoft: 'rgba(255,122,122,0.16)',
  success: '#4ADE9A',
  successSoft: 'rgba(74,222,154,0.18)',
  gold: '#F0D18A',
}

// Color de selección fijo por esquema — ya no es una lista de presets
// elegibles, son estos dos nada más.
const SELECTION_COLOR = {
  light: '#0E7A9B', // celeste de siempre
  dark: '#A6A6A6', // gris neutro (ex "Completo" de daltonismo)
}

const darken = (hex, amount = 0.18) => {
  const n = parseInt(hex.slice(1), 16)
  const clamp = (c) => Math.max(0, Math.min(255, Math.round(c * (1 - amount))))
  const r = clamp((n >> 16) & 255)
  const g = clamp((n >> 8) & 255)
  const b = clamp(n & 255)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

const toRgba = (hex, alpha) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export const getPalette = (scheme) => {
  const base = scheme === 'dark' ? DARK_BASE : LIGHT_BASE
  const primary = scheme === 'dark' ? SELECTION_COLOR.dark : SELECTION_COLOR.light
  const primaryDark = scheme === 'dark' ? SELECTION_COLOR.light : darken(SELECTION_COLOR.light)
  return {
    ...base,
    primary,
    primaryDark,
    primarySoft: toRgba(primary, scheme === 'dark' ? 0.18 : 0.12),
  }
}
