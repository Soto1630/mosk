// Catálogo de muebles. Cada item es paramétrico (se construye con cajas/cilindros),
// así no dependemos de archivos 3D externos y todo carga al instante.
// footprint = [ancho, alto, profundo] en metros, a escala 1.
//
// Idéntico al catalog.js del proyecto original (3Db/editor-3d): es data pura,
// no depende de la plataforma, así que se porta sin cambios.
//
// `price` es un precio de referencia (placeholder) mientras no haya
// integración con catálogos reales de tiendas. La visión del producto es
// tipo Uber Eats / Didi Food: Mosk no vende los muebles, promociona
// tiendas y sus objetos — cuando eso exista, este precio va a venir de la
// API en vez de ser data estática. Por ahora sirve para poder mostrar/ocultar
// el costo según si el usuario inició sesión.

export const CATEGORIES = ['Sala', 'Comedor', 'Dormitorio', 'Cocina', 'Baño', 'Oficina', 'Deco']

export const CATALOG = [
  // ----- Sala -----
  { type: 'sofa',           name: 'Sofá',          emoji: '🛋️', cat: 'Sala',       color: '#6b7280', footprint: [2.0, 0.8, 0.9], price: 450000 },
  { type: 'sillon',         name: 'Sillón',        emoji: '🪑', cat: 'Sala',       color: '#8a93a6', footprint: [1.0, 0.8, 0.9], price: 220000 },
  { type: 'mesa_centro',    name: 'Mesa centro',   emoji: '🛎️', cat: 'Sala',       color: '#9c6b3f', footprint: [1.1, 0.4, 0.6], price: 95000 },
  { type: 'tv',             name: 'TV',            emoji: '📺', cat: 'Sala',       color: '#1f2937', footprint: [1.4, 1.4, 0.4], price: 380000 },
  { type: 'lampara',        name: 'Lámpara',       emoji: '💡', cat: 'Sala',       color: '#cbd5e1', footprint: [0.4, 1.6, 0.4], price: 35000 },
  { type: 'alfombra',       name: 'Alfombra',      emoji: '🟫', cat: 'Sala',       color: '#b5651d', footprint: [2.0, 0.04, 1.4], price: 60000 },

  // ----- Comedor -----
  { type: 'mesa_comedor',   name: 'Mesa comedor',  emoji: '🍽️', cat: 'Comedor',    color: '#9c6b3f', footprint: [1.8, 0.78, 1.0], price: 260000 },
  { type: 'silla',          name: 'Silla',         emoji: '🪑', cat: 'Comedor',    color: '#8b5a2b', footprint: [0.5, 0.9, 0.5], price: 42000 },
  { type: 'mesa',           name: 'Mesa',          emoji: '🪵', cat: 'Comedor',    color: '#9c6b3f', footprint: [1.2, 0.78, 0.8], price: 150000 },
  { type: 'taburete',       name: 'Taburete',      emoji: '🥁', cat: 'Comedor',    color: '#7a7a7a', footprint: [0.4, 0.6, 0.4], price: 28000 },

  // ----- Dormitorio -----
  { type: 'cama',           name: 'Cama',          emoji: '🛏️', cat: 'Dormitorio', color: '#7c8aa8', footprint: [1.6, 0.9, 2.0], price: 520000 },
  { type: 'mesa_noche',     name: 'Mesa noche',    emoji: '🗄️', cat: 'Dormitorio', color: '#9c6b3f', footprint: [0.5, 0.45, 0.4], price: 55000 },
  { type: 'armario',        name: 'Armario',       emoji: '🚪', cat: 'Dormitorio', color: '#8a6a44', footprint: [1.2, 2.0, 0.6], price: 340000 },
  { type: 'comoda',         name: 'Cómoda',        emoji: '🗃️', cat: 'Dormitorio', color: '#9c6b3f', footprint: [1.0, 0.9, 0.5], price: 180000 },

  // ----- Cocina -----
  { type: 'refrigerador',   name: 'Refri',         emoji: '🧊', cat: 'Cocina',     color: '#dfe4ea', footprint: [0.7, 1.8, 0.7], price: 620000 },
  { type: 'estufa',         name: 'Estufa',        emoji: '🔥', cat: 'Cocina',     color: '#3a3f47', footprint: [0.6, 0.9, 0.6], price: 310000 },
  { type: 'fregadero',      name: 'Fregadero',     emoji: '🧼', cat: 'Cocina',     color: '#8a6a44', footprint: [1.2, 0.9, 0.6], price: 140000 },
  { type: 'gabinete',       name: 'Gabinete',      emoji: '🧰', cat: 'Cocina',     color: '#8a6a44', footprint: [0.8, 0.9, 0.6], price: 120000 },
  { type: 'isla_cocina',    name: 'Isla',          emoji: '🏝️', cat: 'Cocina',     color: '#7c8aa8', footprint: [1.6, 0.9, 0.9], price: 410000 },
  { type: 'microondas',     name: 'Microondas',    emoji: '🍱', cat: 'Cocina',     color: '#2b2f36', footprint: [0.5, 0.3, 0.35], price: 85000 },
  { type: 'lavadora',       name: 'Lavadora',      emoji: '🧺', cat: 'Cocina',     color: '#e6e9ee', footprint: [0.6, 0.85, 0.6], price: 450000 },

  // ----- Baño -----
  { type: 'inodoro',        name: 'Inodoro',       emoji: '🚽', cat: 'Baño',       color: '#f3f5f7', footprint: [0.45, 0.8, 0.65], price: 130000 },
  { type: 'banera',         name: 'Bañera',        emoji: '🛁', cat: 'Baño',       color: '#eef2f6', footprint: [1.7, 0.6, 0.75], price: 290000 },
  { type: 'lavamanos',      name: 'Lavamanos',     emoji: '🚰', cat: 'Baño',       color: '#eef2f6', footprint: [0.6, 0.9, 0.45], price: 95000 },

  // ----- Oficina -----
  { type: 'escritorio',     name: 'Escritorio',    emoji: '🖥️', cat: 'Oficina',    color: '#8a6a44', footprint: [1.4, 0.75, 0.7], price: 175000 },
  { type: 'silla_oficina',  name: 'Silla oficina', emoji: '💺', cat: 'Oficina',    color: '#2f3338', footprint: [0.6, 1.1, 0.6], price: 130000 },
  { type: 'estanteria',     name: 'Estantería',    emoji: '📚', cat: 'Oficina',    color: '#a87f4f', footprint: [1.0, 1.8, 0.3], price: 110000 },

  // ----- Deco -----
  { type: 'planta',         name: 'Planta',        emoji: '🪴', cat: 'Deco',       color: '#3f7d4f', footprint: [0.5, 1.4, 0.5], price: 25000 },
  { type: 'planta_pequena', name: 'Maceta',        emoji: '🌱', cat: 'Deco',       color: '#4f8d5f', footprint: [0.3, 0.6, 0.3], price: 12000 },
  { type: 'puerta',         name: 'Puerta',        emoji: '🚪', cat: 'Deco',       color: '#9c6b3f', footprint: [0.9, 2.05, 0.16], price: 150000 },
  { type: 'ventana',        name: 'Ventana',       emoji: '🪟', cat: 'Deco',       color: '#a8d8ea', footprint: [1.2, 0.8, 0.02], price: 130000 },
]

export const getDef = (type) => CATALOG.find((c) => c.type === type) ?? CATALOG[0]

// Tienda de referencia para cada mueble (portado de mockListing en
// StoreView.jsx del proyecto original) — no hay integración real con
// tiendas todavía, así que se asigna de forma determinística según el
// `type`: el mismo mueble siempre muestra la misma tienda, no cambia en
// cada render ni entre pantallas (catálogo del editor y pestaña Tiendas
// usan esta misma función).
const STORES = ['CasaViva', 'Nórdico Home', 'Loft & Co.', 'Raíz Muebles', 'Interior Sur', 'Muebles del Valle']

const hashStr = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export const storeFor = (type) => STORES[hashStr(type) % STORES.length]
