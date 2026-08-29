// Sistema de diseño compartido por toda la app. Paleta "Menta y cielo" —
// tema claro, fresco y creativo (celeste + verde menta). Los paneles siguen
// usando blur real (expo-blur) pero con tinte claro, y los acentos celeste/
// menta se reservan sobre todo para íconos de categoría y estados (activo,
// éxito) sobre el fondo claro.
//
// `spacing`, `radius` y `type` están en escala relativa a la pantalla (ver
// theme/responsive.js) — así toda la app crece/achica de forma consistente
// entre un celular chico y una tablet, en vez de usar píxeles fijos.
import { moderateScale } from './responsive'

// Tipografía: Poppins — geométrica y redondeada, va con el tono fresco/
// creativo de la paleta (la "o"/"a" circulares combinan con los bordes muy
// redondeados que ya usa la UI). Trae los mismos pesos que antes se pedían
// por `fontWeight` (500/600/700/800), así que la escala de `type` no cambia
// de tamaños, solo de fuente. Las fuentes son archivos estáticos por peso
// (no variable font), así que en RN hay que apuntar `fontFamily` al peso
// exacto en vez de `fontWeight` — ver App.js para la carga con `useFonts`.
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extraBold: 'Poppins_800ExtraBold',
}

export const colors = {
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

  // Verde turquesa cálido — mismo criterio que la paleta dinámica (ver
  // theme/palettes.js): `primary` para RELLENOS (botones, FAB, avatar)
  // siempre con `onPrimary` (oscuro) encima; `primaryDark` es el mismo tono
  // más oscuro/saturado, para cuando el color va COMO TEXTO/ícono/tinte
  // suelto sobre el fondo claro de la app (links, spinners, sliders) — el
  // claro solo no tiene contraste suficiente para eso.
  primary: '#5BCD9D',
  primaryDark: '#1F7A54',
  primarySoft: 'rgba(31,122,84,0.16)',
  onPrimary: '#1E3A2E',
  accent: '#55C0DE',

  mint: '#7ED9B8',
  sky: '#55C0DE',

  danger: '#DC4C4C',
  dangerSoft: 'rgba(220,76,76,0.12)',
  success: '#2F9C74',
  successSoft: 'rgba(126,217,184,0.28)',
  gold: '#e8c368',

  // Fondo/niebla del canvas 3D del editor — mismo espíritu "cielo" que el
  // resto de la paleta, para que el visor no desentone con la UI clara.
  canvasBg: '#DCEFF5',
  // Piso exterior (fuera de los cuartos): pasto/terreno natural. La
  // variación ya no son parches dibujados a mano — es ruido real (ver
  // scene/groundShader.js) mezclando estos tres tonos por píxel.
  canvasGround: '#8FBB78',
  canvasGroundLight: '#A9D194',
  canvasGroundDark: '#729B60',
  canvasGroundFleck: '#B99B6B',
  // Grilla técnica: solo se muestra en vista 2D (plano) como ayuda de
  // medición, así que puede ser más neutra/clara sin competir con el pasto.
  canvasGridLine: '#EDE6D0',
  canvasGridSection: '#C9BE95',
}

export const gradients = {
  hero: [colors.bgTop, colors.bgBottom],
  primary: [colors.primary, colors.primaryDark],
}

export const spacing = (n) => moderateScale(n * 4, 0.3)

export const radius = {
  xs: moderateScale(6, 0.3),
  sm: moderateScale(10, 0.3),
  md: moderateScale(16, 0.3),
  lg: moderateScale(24, 0.3),
  xl: moderateScale(30, 0.3),
  pill: 999,
}

export const type = {
  display: { fontFamily: fonts.extraBold, fontSize: moderateScale(30), letterSpacing: -0.4 },
  title: { fontFamily: fonts.extraBold, fontSize: moderateScale(20), letterSpacing: -0.2 },
  subtitle: { fontFamily: fonts.semiBold, fontSize: moderateScale(14) },
  body: { fontFamily: fonts.medium, fontSize: moderateScale(14) },
  label: { fontFamily: fonts.bold, fontSize: moderateScale(12.5), letterSpacing: 0.2 },
  caption: { fontFamily: fonts.semiBold, fontSize: moderateScale(11.5) },
}

// Sombras: sobre fondo claro una sombra negra fuerte se ve sucia, así que
// acá quedan livianas — la separación de planos la hace sobre todo `border`
// + `surfaceAlt`, y la sombra nada más suma algo de profundidad.
export const shadow = {
  sm: {
    shadowColor: '#0E2A2F',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#0E2A2F',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  lg: {
    shadowColor: '#0E2A2F',
    shadowOpacity: 0.14,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  glow: {
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
}
