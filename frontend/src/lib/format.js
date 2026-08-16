// Formato de precios. Placeholder simple mientras el precio sea data
// estática del catálogo (ver catalog.js) — cuando venga de una API de
// catálogos de tiendas reales, este es el único lugar a tocar.
export const formatPrice = (n) => `$${Math.round(n).toLocaleString('es-AR')}`
