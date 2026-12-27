import type { StructureResolver } from 'sanity/structure'
import { BellIcon } from '@sanity/icons/Bell'
import { ClockIcon } from '@sanity/icons/Clock'
import { CogIcon } from '@sanity/icons/Cog'
import { ImagesIcon } from '@sanity/icons/Images'
import { StarIcon } from '@sanity/icons/Star'
import { TagIcon } from '@sanity/icons/Tag'

export const UNICOS = ['horario', 'aviso', 'opiniones', 'fotos', 'negocio'] as const

/** El menú, por orden de uso: lo que más se cambia, arriba. */
export const estructura: StructureResolver = (S) => {
  const fijo = (tipo: (typeof UNICOS)[number], titulo: string, icono: any) =>
    S.listItem().id(tipo).title(titulo).icon(icono).child(S.document().schemaType(tipo).documentId(tipo).title(titulo))
  return S.list().title('Mi web').items([
    fijo('horario', 'Horario, festivos y vacaciones', ClockIcon),
    fijo('aviso', 'Aviso arriba de la web', BellIcon),
    S.listItem().id('motos').title('Motos en venta').icon(TagIcon).child(S.documentTypeList('moto').title('Motos en venta').defaultOrdering([{ field: '_createdAt', direction: 'desc' }])),
    S.divider(),
    fijo('opiniones', 'Opiniones de Google', StarIcon),
    fijo('fotos', 'Fotos del taller', ImagesIcon),
    fijo('negocio', 'Teléfonos y datos legales', CogIcon),
  ])
}
