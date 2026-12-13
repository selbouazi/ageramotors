// Datos reales del negocio: ficha de Google Maps y rótulo de la fachada (dic. 2026).
export const business = {
  // Marca única en toda la web: «Ageramotors», como en el logo.
  name: 'Ageramotors',
  fullName: 'Ageramotors Mecànica Motos', // nombre de la ficha de Google, solo como referencia
  phone: '633 08 82 62',
  phoneHref: 'tel:+34633088262',
  landline: '877 66 62 26',
  landlineHref: 'tel:+34877666226',
  whatsappHref: 'https://wa.me/34633088262?text=Hola%2C%20quiero%20pedir%20cita%20para%20mi%20moto',
  email: 'ageramotors77@gmail.com',
  address: "Carrer de l'Anoia, 50",
  city: '43700 El Vendrell, Tarragona',
  mapsUrl:
    'https://www.google.com/maps/place/Ageramotors+Mec%C3%A0nica+Motos/@41.2196296,1.5251382,17z/data=!4m6!3m5!1s0x12a38bd4de4be2dd:0x645a2b1169be5104!8m2!3d41.2196296!4d1.5251382',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=41.2196296,1.5251382',
  mapsEmbed:
    'https://maps.google.com/maps?q=Ageramotors%20Mec%C3%A0nica%20Motos%2C%20Carrer%20de%20l%27Anoia%2050%2C%20El%20Vendrell&z=16&output=embed',
  rating: '4,8',
  reviewCount: 184,
}

export const hours = [
  { day: 'Lunes', idx: 1, slots: ['9:00–13:00', '15:00–19:00'] },
  { day: 'Martes', idx: 2, slots: ['9:00–13:00', '15:00–19:00'] },
  { day: 'Miércoles', idx: 3, slots: ['9:00–13:00', '15:00–19:00'] },
  { day: 'Jueves', idx: 4, slots: ['9:00–13:00', '15:00–19:00'] },
  { day: 'Viernes', idx: 5, slots: ['9:00–14:00'] },
  { day: 'Sábado', idx: 6, slots: [] },
  { day: 'Domingo', idx: 0, slots: [] },
]

// Minutos desde medianoche, hora de España. 0 = domingo.
export const openRanges = {
  0: [], 1: [[540, 780], [900, 1140]], 2: [[540, 780], [900, 1140]], 3: [[540, 780], [900, 1140]],
  4: [[540, 780], [900, 1140]], 5: [[540, 840]], 6: [],
}

// Extractos de reseñas públicas de Google Maps (nombre acortado).
export const reviews = [
  {
    author: 'Patry V.',
    when: 'hace 2 meses',
    text: 'Le he llevado mi quad pensando que lo tendría que vender por piezas y Jonathan me lo ha puesto en marcha en tiempo récord. El trato es increíble.',
  },
  {
    author: 'Carles R.',
    when: 'hace 2 meses',
    text: 'Pedí cita, entregué la moto y la recogí a la hora que me dijo. Cumplió la entrega el mismo día y hasta hizo un arreglo que no le había pedido.',
  },
  {
    author: 'Michael R.',
    when: 'hace 4 meses',
    text: 'Precios justos en comparación con la competencia, que te hace presupuestos sin revisar aún la moto.',
  },
]

// Datos legales del titular (LSSI-CE, art. 10). Faltan por confirmar con el cliente:
// mientras sean null, las páginas legales muestran «pendiente» en su lugar.
export const legal = {
  titular: null, // nombre y apellidos o razón social
  nif: null, // NIF / CIF
  registro: null, // datos registrales, solo si es sociedad
  hosting: null, // proveedor de alojamiento de la web
  actualizado: '11 de diciembre de 2026',
}
