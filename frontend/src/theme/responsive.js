// Utilidades para que la UI escale de forma relativa al tamaño real de
// pantalla (celular chico, celular grande, tablet) en vez de usar valores
// en píxeles fijos como si todos los dispositivos midieran lo mismo.
//
// Patrón "moderate scale" (el mismo que usa react-native-size-matters):
// se escala en proporción al ancho/alto de pantalla contra un diseño de
// referencia, pero atenuado con un factor para que en pantallas grandes
// (tablets, `app.json` tiene `ios.supportsTablet: true`) no todo termine
// gigante — crece, pero menos que proporcionalmente.
import { Dimensions, PixelRatio } from 'react-native'

// Dispositivo de referencia sobre el que se afinó el diseño (iPhone en
// portrait, ~375×812). Todo se escala en relación a esto.
const BASE_WIDTH = 375
const BASE_HEIGHT = 812

let { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

// La app está fijada a portrait (app.json), pero igual escuchamos cambios
// de tamaño (split-screen / foldables en Android) para mantener esto al día.
Dimensions.addEventListener('change', ({ window }) => {
  SCREEN_WIDTH = window.width
  SCREEN_HEIGHT = window.height
})

export const getScreenWidth = () => SCREEN_WIDTH
export const getScreenHeight = () => SCREEN_HEIGHT

// Ancho/alto como porcentaje de la pantalla actual.
export const wp = (percent) => (percent * SCREEN_WIDTH) / 100
export const hp = (percent) => (percent * SCREEN_HEIGHT) / 100

// Escala proporcional simple (crece/achica 1:1 con el ancho de pantalla).
export const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size
export const verticalScale = (size) => (SCREEN_HEIGHT / BASE_HEIGHT) * size

// Escala "moderada": como `scale`, pero atenuada por `factor` (0–1). Con un
// factor bajo, un tablet no termina con textos/íconos ~2.5x más grandes que
// un celular — crecen, pero suavizado.
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor
export const moderateVerticalScale = (size, factor = 0.5) => size + (verticalScale(size) - size) * factor

// Redondea al píxel físico más cercano — útil para bordes finos (1px).
export const px = (size) => PixelRatio.roundToNearestPixel(size)
