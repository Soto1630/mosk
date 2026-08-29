// Paletas para el sistema de Configuración (ver context/SettingsContext.js):
// solo claro/oscuro/automático. La base "Menta y cielo" (celeste + verde
// menta) es la misma que ya usaba toda la app.
//
// El color de selección (`primary`/`primaryDark`/`primarySoft` — el que usan
// los estados "seleccionado": radio, pestaña activa, fila resaltada, botón
// de menú, etc.) ya no es elegible por el usuario, son estos dos fijos.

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
  accent: '#7ED9B8',
  mint: '#7ED9B8',
  sky: '#55C0DE',
  danger: '#FF7A7A',
  dangerSoft: 'rgba(255,122,122,0.16)',
  success: '#4ADE9A',
  successSoft: 'rgba(74,222,154,0.18)',
  gold: '#F0D18A',
}

// Verde turquesa cálido — mismo en claro y oscuro (no varía por tema). El
// primer intento (#B8E8CE) era demasiado pastel/desaturado ("aguado"): este
// sube la saturación para que se vea sólido/opaco en vez de lavado (#45C992),
// y después se aclaró un toque más a pedido (#5BCD9D) — manteniendo la
// saturación, no volviendo a pastel.
//   - MINT       → `primary`: relleno de superficies (botones, FAB, chip
//     activo, pestaña activa) — siempre junto con `onPrimary` (oscuro)
//     encima.
//   - MINT_TEXT  → `primaryDark`: el mismo tono pero más oscuro/saturado,
//     para cuando el color va COMO TEXTO/ícono/tinte de slider directo
//     sobre el fondo (links, valores destacados, spinners) — con MINT solo
//     ahí no hay contraste suficiente para leerse.
const MINT = '#5BCD9D'
const MINT_TEXT = '#1F7A54'
const MINT_ON = '#1E3A2E'

const toRgba = (hex, alpha) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export const getPalette = (scheme) => {
  const base = scheme === 'dark' ? DARK_BASE : LIGHT_BASE
  return {
    ...base,
    primary: MINT,
    primaryDark: MINT_TEXT,
    primarySoft: toRgba(MINT_TEXT, 0.16),
    onPrimary: MINT_ON,
  }
}
