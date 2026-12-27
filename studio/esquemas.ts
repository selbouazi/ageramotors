import { defineArrayMember, defineField, defineType } from 'sanity'

// De 06:00 a 23:45, cada cuarto de hora: se elige de una lista, sin teclear.
const HORAS: string[] = []
for (let m = 6 * 60; m < 24 * 60; m += 15) HORAS.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
const DIAS = [['lunes', 'Lunes'], ['martes', 'Martes'], ['miercoles', 'Miércoles'], ['jueves', 'Jueves'], ['viernes', 'Viernes'], ['sabado', 'Sábado'], ['domingo', 'Domingo']]
const DMA = { dateFormat: 'DD/MM/YYYY' }
const fecha = (f?: string) => (f ? f.split('-').reverse().join('/') : '¿qué día?')

const abierto = (p: any) => !p?.cerrado
const partido = (p: any) => !p?.cerrado && !!p?.partido
const hora = (name: string, title: string, visible: (p: any) => boolean, tras?: string) =>
  defineField({
    name, title, type: 'string', options: { list: HORAS },
    hidden: ({ parent }) => !visible(parent),
    validation: (r) => r.custom((v, c) => {
      const p = c.parent as any
      if (!visible(p)) return true
      if (!v) return 'Falta la hora'
      return tras && p?.[tras] && v <= p[tras] ? 'Tiene que ser más tarde que la anterior' : true
    }),
  })

const dia = defineType({
  name: 'dia', title: 'Día', type: 'object', options: { columns: 2 },
  fields: [
    defineField({ name: 'cerrado', title: 'Cerrado todo el día', type: 'boolean', initialValue: false }),
    defineField({ name: 'partido', title: 'Cierra a mediodía', type: 'boolean', initialValue: true, hidden: ({ parent }) => !abierto(parent) }),
    hora('abre', 'Abre', abierto),
    hora('cierra', 'Cierra', abierto, 'abre'),
    hora('abre2', 'Vuelve a abrir', partido, 'cierra'),
    hora('cierra2', 'Cierra por la tarde', partido, 'abre2'),
  ],
})
const cierre = defineType({
  name: 'cierre', title: 'Días cerrados', type: 'object',
  fields: [
    defineField({ name: 'desde', title: 'Primer día', type: 'date', options: DMA, validation: (r) => r.required().error('Elige el día') }),
    defineField({ name: 'hasta', title: 'Último día', type: 'date', options: DMA, description: 'Solo si son varios días.', validation: (r) => r.custom((v, c) => (v && (c.parent as any)?.desde > v ? 'Tiene que ser después del primer día' : true)) }),
    defineField({ name: 'motivo', title: 'Motivo', type: 'string', description: 'Sale en la web: Navidad, vacaciones, fiesta mayor…', validation: (r) => r.required().max(40) }),
  ],
  preview: { select: { d: 'desde', h: 'hasta', m: 'motivo' }, prepare: ({ d, h, m }) => ({ title: m || 'Cierre', subtitle: `${fecha(d)}${h && h !== d ? ` al ${fecha(h)}` : ''}` }) },
})

const foto = (name: string, title: string, description: string) =>
  defineField({
    name, title, description, type: 'image', options: { hotspot: true, accept: 'image/*' },
    validation: (r) => r.custom((v: any) => {
      const m = /-(\d+)x(\d+)-/.exec(v?.asset?._ref ?? '')
      return m && Math.min(+m[1], +m[2]) < 700 ? 'Es pequeña y se verá borrosa. Prueba con la original del móvil.' : true
    }).warning(),
  })
const unico = (name: string, title: string, description: string, fields: any[], extra: any = {}) =>
  defineType({ name, title, type: 'document', description, fields, preview: { prepare: () => ({ title }) }, ...extra })

const horario = unico('horario', 'Horario, festivos y vacaciones', 'Cambia la tabla del horario y el «Abierto ahora» de la portada.', [
  defineField({ name: 'cierres', title: 'Festivos y vacaciones', type: 'array', of: [defineArrayMember({ type: 'cierre' })], description: 'Los que ya han pasado no salen.' }),
  ...DIAS.map(([name, title]) => defineField({ name, title, type: 'dia', validation: (r) => r.required() })),
])
const aviso = unico('aviso', 'Aviso arriba de la web', 'Una frase en lo más alto de la portada. Por ejemplo: «En agosto abrimos solo por la mañana».', [
  defineField({ name: 'activo', title: 'Enseñar el aviso', type: 'boolean', initialValue: false }),
  defineField({ name: 'texto', title: 'Aviso', type: 'string', validation: (r) => r.max(90).error('Como mucho 90 letras, para que quepa en el móvil') }),
  defineField({ name: 'hasta', title: 'Último día', type: 'date', options: DMA, description: 'Se quita solo al acabar ese día. Vacío: se queda hasta que lo apagues.' }),
], { validation: (r: any) => r.custom((d: any) => (d?.activo && !d?.texto?.trim() ? 'Escribe el aviso o apágalo' : true)) })

const opiniones = unico('opiniones', 'Opiniones de Google', 'Copia los números y las reseñas de vuestra ficha de Google, tal como están escritas.', [
  defineField({ name: 'media', title: 'Nota media', type: 'number', validation: (r) => r.required().min(1).max(5) }),
  defineField({ name: 'total', title: 'Número de reseñas', type: 'number', validation: (r) => r.required().integer().min(1) }),
  defineField({
    name: 'destacadas', title: 'Reseñas que salen en la web', type: 'array', description: 'La primera sale en grande.', validation: (r) => r.required().min(1).max(5),
    of: [defineArrayMember({
      type: 'object', name: 'resena', title: 'Reseña',
      fields: [
        defineField({ name: 'autor', title: 'Nombre', type: 'string', description: 'Nombre y la inicial del apellido.', validation: (r) => r.required() }),
        defineField({ name: 'texto', title: 'Reseña', type: 'text', rows: 4, validation: (r) => r.required().max(260) }),
        defineField({ name: 'fecha', title: 'Fecha aproximada', type: 'date', options: DMA, description: 'La web escribe sola «hace 2 meses».', validation: (r) => r.required() }),
      ],
      preview: { select: { title: 'autor', subtitle: 'texto' } },
    })],
  }),
])
const fotos = unico('fotos', 'Fotos del taller', 'Si dejas una vacía, se queda la que ya había. Si sale gente, con su permiso.', [
  foto('principal', 'Foto grande', 'Ocupa todo el ancho. Mejor apaisada.'),
  foto('alta', 'Foto vertical', 'Ahora: la persiana de noche.'),
  foto('exposicion', 'Exposición', 'Mejor apaisada.'),
  foto('fachada', 'Fachada', 'Mejor apaisada.'),
])
const nueve = (v?: string) => (!v || /^(\+?34)?\d{9}$/.test(v.replace(/[\s.-]/g, '')) ? true : 'Tiene que tener 9 cifras')
const negocio = unico('negocio', 'Teléfonos y datos legales', 'Cambian en toda la web a la vez.', [
  defineField({ name: 'telefono', title: 'Móvil', type: 'string', validation: (r) => [r.required(), r.custom(nueve)] }),
  defineField({ name: 'whatsapp', title: 'WhatsApp', type: 'string', validation: (r) => [r.required(), r.custom(nueve)] }),
  defineField({ name: 'fijo', title: 'Teléfono fijo', type: 'string', validation: (r) => [r.required(), r.custom(nueve)] }),
  defineField({ name: 'email', title: 'Correo', type: 'string', validation: (r) => [r.required(), r.email().error('No parece un correo')] }),
  defineField({ name: 'titular', title: 'Aviso legal: nombre o razón social', type: 'string' }),
  defineField({ name: 'nif', title: 'Aviso legal: NIF', type: 'string' }),
  defineField({ name: 'registro', title: 'Aviso legal: datos del registro', type: 'string', description: 'Solo si es una sociedad.' }),
])

const ESTADOS = [{ value: 'disponible', title: 'Disponible' }, { value: 'reservada', title: 'Reservada' }, { value: 'vendida', title: 'Vendida (no sale)' }]
const moto = defineType({
  name: 'moto', title: 'Moto en venta', type: 'document',
  fields: [
    defineField({ name: 'nombre', title: 'Marca y modelo', type: 'string', validation: (r) => r.required().max(50) }),
    defineField({ name: 'estado', title: 'Estado', type: 'string', initialValue: 'disponible', options: { list: ESTADOS, layout: 'radio', direction: 'horizontal' }, validation: (r) => r.required() }),
    defineField({ name: 'foto', title: 'Foto', type: 'image', options: { hotspot: true, accept: 'image/*' }, description: 'Tapa la matrícula si se lee.', validation: (r) => r.required().error('Pon una foto') }),
    defineField({ name: 'precio', title: 'Precio (€)', type: 'number', description: 'Vacío: sale «Consultar precio».', validation: (r) => r.min(1) }),
    defineField({ name: 'ano', title: 'Año', type: 'number', validation: (r) => r.integer().min(1950).max(2100) }),
    defineField({ name: 'km', title: 'Kilómetros', type: 'number', validation: (r) => r.integer().min(0) }),
    defineField({ name: 'cc', title: 'Cilindrada (cc)', type: 'number', validation: (r) => r.integer().min(1) }),
    defineField({ name: 'texto', title: 'Algo más', type: 'text', rows: 3, validation: (r) => r.max(180) }),
  ],
  preview: { select: { title: 'nombre', p: 'precio', e: 'estado', media: 'foto' }, prepare: ({ title, p, e, media }) => ({ title, media, subtitle: [p ? `${p} €` : 'Sin precio', ESTADOS.find((x) => x.value === e)?.title].filter(Boolean).join(' · ') }) },
})

export const schemaTypes = [dia, cierre, horario, aviso, moto, opiniones, fotos, negocio]
