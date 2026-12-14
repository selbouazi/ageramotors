// Prepara el modelo de Sketchfab para la web:
// agrupa las ~600 piezas en conjuntos (para el despiece y para girar las ruedas),
// junta la geometría por material (pocas llamadas de dibujo) y deja un material propio en los discos.
// Uso: node scripts/preparar-moto.mjs modelos/three_cylinder_naked_street_bike.glb modelos/moto-agrupada.glb
// Después:
//   npx gltf-transform weld modelos/moto-agrupada.glb w.glb
//   npx gltf-transform simplify w.glb s.glb --ratio 0.45 --error 0.0008
//   npx gltf-transform draco s.glb public/modelos/moto.glb --quantize-position 12 --quantize-normal 8 --quantize-texcoord 10 --encode-speed 0
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { joinPrimitives, transformPrimitive, prune, dedup } from '@gltf-transform/functions'

const [input, output] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read(input)
const root = doc.getRoot()
const scene = root.listScenes()[0]

const has = (s, ...words) => words.some((w) => s.includes(w))

/** Decide el conjunto de una pieza a partir de su nombre y los de sus padres. */
function groupOf(path) {
  const p = path.toLowerCase()
  if (has(p, 'front tire', 'front rim', 'front rotor', 'fromt rotor', 'front  abs', 'front abs', 'front spacer', 'front axle') || /head stem.*valve stem(?!\.)/.test(p))
    return 'ruedaDelantera'
  if (has(p, 'rear tire', 'rear wheel geometry', 'rear sprocket', 'rear rotor', 'sprocket nuts', 'sprocket studs', 'rear abs ring', 'rear abs sensor ring', 'rear abs bolts', 'valve stem.001', 'rear wheel spacer', 'rear axle'))
    return 'ruedaTrasera'
  if (has(p, 'head stem', 'head bearings')) return 'direccion'
  if (has(p, 'fuel tank', 'tank sides', 'tank front trim', 'tank dressing', 'scoop', 'fuel cap')) return 'deposito'
  if (has(p, 'seat', 'tail', 'subframe cover', 'license plate', 'plate bracket', 'rear turn signal', 'rear signal', 'undertail')) return 'colin'
  if (has(p, 'header', 'exhaust', 'o2 sensor')) return 'escape'
  if (
    has(p, 'swingarn', 'link surface', 'outer link', 'inner link', 'left chain tensioner', 'right chain tensioner', 'rear caliper', 'rear brake pads', 'rear brake lines', 'rear abs sensor', 'hall sensor', 'caliper pin', 'rear wheel adjusters', 'linkage', 'shock', 'piston chrome', 'bumper', 'rear hugger', 'bleed nipple.001', 'rear brake line')
  )
    return 'basculante'
  if (has(p, 'frame', 'subframe', 'battery box', 'engine mount', 'rearset', 'pegs', 'passenger', 'kickstand', 'rear brake pedal', 'rear master', 'shift', 'quick', 'swingarm pivot', 'pillian', 'rectifier', 'regulator', 'abs block', 'rear brake fluid'))
    return 'chasis'
  return 'motor'
}

const isRotor = (p) => /rotor outer|rotor inner|rear rotor(?! bolts)/i.test(p)

// Material propio para los discos (se ponen al rojo en la escena de frenos).
let rotorMat = null

const buckets = new Map() // grupo -> Map(material -> [primitivas])
const pathOf = (node) => {
  const names = []
  let n = node
  while (n) {
    names.unshift(n.getName())
    n = n.listParents().find((x) => x.propertyType === 'Node')
  }
  return names.join(' / ')
}

for (const node of root.listNodes()) {
  const mesh = node.getMesh()
  if (!mesh) continue
  const path = pathOf(node)
  const group = groupOf(path)
  const world = node.getWorldMatrix()
  for (const prim of mesh.listPrimitives()) {
    const copy = prim.clone()
    for (const sem of copy.listSemantics()) copy.setAttribute(sem, copy.getAttribute(sem).clone())
    if (copy.getIndices()) copy.setIndices(copy.getIndices().clone())
    transformPrimitive(copy, world)
    let mat = prim.getMaterial()
    if (isRotor(path) && mat) {
      rotorMat ??= mat.clone().setName('Rotor')
      mat = rotorMat
    }
    copy.setMaterial(mat)
    if (!buckets.has(group)) buckets.set(group, new Map())
    const byMat = buckets.get(group)
    if (!byMat.has(mat)) byMat.set(mat, [])
    byMat.get(mat).push(copy)
  }
}

// Escena nueva: un nodo por conjunto, una malla por material.
for (const child of scene.listChildren()) scene.removeChild(child)
const moto = doc.createNode('moto')
scene.addChild(moto)
const counts = {}
for (const [group, byMat] of buckets) {
  const gNode = doc.createNode(group)
  const mesh = doc.createMesh(group)
  counts[group] = 0
  for (const [mat, prims] of byMat) {
    // Solo se juntan primitivas con los mismos atributos.
    const sig = (pr) =>
      pr.listSemantics().sort().map((s) => s + ':' + pr.getAttribute(s).getComponentType() + ':' + pr.getAttribute(s).getType()).join(',') +
      '|' + pr.getMode() + '|' + (pr.getIndices() ? 'i' : 'n')
    const bySig = new Map()
    prims.forEach((pr) => (bySig.get(sig(pr)) ?? bySig.set(sig(pr), []).get(sig(pr))).push(pr))
    for (const list of bySig.values()) {
      const joined = list.length > 1 ? joinPrimitives(list) : list[0]
      joined.setMaterial(mat)
      mesh.addPrimitive(joined)
      counts[group] += (joined.getIndices()?.getCount() ?? 0) / 3
    }
  }
  gNode.setMesh(mesh)
  moto.addChild(gNode)
}

await doc.transform(prune(), dedup())
await io.write(output, doc)
console.log('triángulos por conjunto:', Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Math.round(v)])))
