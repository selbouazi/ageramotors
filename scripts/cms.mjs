// Guarda en src/cms.json lo publicado en el panel: es lo que enseña la web mientras (o si no) responde Sanity.
// Lo ejecuta npm run build. Si Sanity falla, se queda la copia anterior.
import { writeFileSync } from 'node:fs'
import { leeCms } from '../src/cms.js'

try {
  const cms = await leeCms()
  if (!cms.horario || !cms.negocio) throw new Error('el panel está vacío')
  writeFileSync('src/cms.json', JSON.stringify(cms, null, 2) + '\n')
  console.log('Panel: datos al día.')
} catch (e) {
  console.warn(`Panel: no se ha podido leer (${e.message}). Se usa la copia guardada.`)
}
