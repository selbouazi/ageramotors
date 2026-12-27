import { useFrame } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { diagSweep, level, tour } from '../scroll'

// Modelo: «Three Cylinder Naked Street Bike» de Jamie Hamel-Smith (Sketchfab, CC BY 4.0),
// preparado con scripts/preparar-moto.mjs (piezas agrupadas) y comprimido con Draco.
export const MOTO_URL = '/modelos/moto.glb'
// Geometría comprimida con Draco; el decodificador se sirve desde la propia web (public/draco).
export const DRACO = '/draco/'
const LENGTH = 2.1 // metros
const GROUPS = ['motor', 'chasis', 'escape', 'basculante', 'deposito', 'colin', 'ruedaTrasera', 'direccion', 'ruedaDelantera']

// Escenas (ver scenes.js)
const S = { mantenimiento: 1, neumaticos: 2, frenos: 3, transmision: 4, electricidad: 5, cita: 7 }

/** Conjuntos que se quedan iluminados en cada servicio; el resto se atenúa. */
const FOCUS = {
  [S.mantenimiento]: ['motor', 'escape'],
  [S.neumaticos]: ['ruedaTrasera'],
  [S.frenos]: ['ruedaDelantera', 'direccion'],
  [S.transmision]: ['basculante', 'ruedaTrasera'],
  [S.electricidad]: ['direccion', 'colin'],
}

/**
 * Puntos sobre las piezas. Se anclan a la caja de una malla (conjunto + material);
 * `at` es el punto dentro de esa caja (0..1 por eje, en ejes del modelo).
 */
// izq: en móvil la etiqueta se abre hacia la izquierda (para no pisar otra o salirse).
const HOTSPOTS = [
  { scene: S.mantenimiento, group: 'motor', mat: 'Brass', label: 'Bujías', tip: 'Se miran y se cambian cuando toca.' },
  { scene: S.mantenimiento, group: 'motor', mat: 'Engine_Gray_Rough', at: [0.5, 0.2, 0.5], label: 'Aceite y filtro', izq: true, tip: 'Según los kilómetros y el tipo de moto.' },
  { scene: S.mantenimiento, group: 'motor', mat: 'Coolant_Bottle', label: 'Refrigerante', tip: 'Nivel y estado del líquido.' },
  { scene: S.neumaticos, group: 'ruedaTrasera', mat: 'Tires', at: [1, 0.92, 0.5], label: 'Neumático', tip: 'Desgaste, presión y fecha de fabricación.' },
  { scene: S.neumaticos, group: 'ruedaTrasera', mat: 'Wheels', at: [1, 0.5, 0.5], label: 'Llanta', tip: 'Montaje y equilibrado.' },
  { scene: S.frenos, group: 'ruedaDelantera', mat: 'Rotor', at: [1, 0.8, 0.5], label: 'Disco', tip: 'Grosor mínimo y alabeo.' },
  { scene: S.frenos, group: 'direccion', mat: 'Brake_Pads', at: [1, 0.5, 0.5], label: 'Pinza y pastillas', tip: 'Pastillas con material y pinza que no agarrota.' },
  { scene: S.frenos, group: 'chasis', mat: 'Brake_Fluid', label: 'Líquido', tip: 'Se cambia aunque el nivel esté bien.' },
  { scene: S.transmision, group: 'basculante', mat: 'Chain_Outer_Plates', at: [0, 0.5, 0.35], label: 'Cadena', tip: 'Tensión, engrase y estiramiento.' },
  { scene: S.transmision, group: 'ruedaTrasera', mat: 'Black_Dull_Metal', at: [0, 0.85, 0.5], label: 'Corona', izq: true, tip: 'Se cambia junto con piñón y cadena.' },
  { scene: S.electricidad, group: 'direccion', mat: 'SMD_LED', at: [0.5, 0.5, 0], label: 'Faro', tip: 'Luces, intermitentes y reglaje.' },
  { scene: S.electricidad, group: 'motor', mat: 'Electrical', label: 'Instalación', tip: 'Batería, carga y cableado, medidos con polímetro.' },
]

const RED = new THREE.Color('#ff2a0a')
const ORANGE = new THREE.Color('#ff9a2e')
const tmpColor = new THREE.Color()

export function Moto({ reducedMotion }) {
  const { scene } = useGLTF(MOTO_URL, DRACO, false)
  const container = useRef()
  const beam = useRef()
  const scanPlane = useRef()
  const labels = useRef([])
  const arrival = useRef(reducedMotion ? 1 : 0)
  const spin = useRef(0)
  const beamTarget = useMemo(() => new THREE.Object3D(), [])

  const rig = useMemo(() => {
    // El recorrido mete el modelo en su propio grupo: se guarda la referencia por si se vuelve a montar.
    const model = scene.userData.moto ?? scene.getObjectByName('moto') ?? scene
    scene.userData.moto = model
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const L = size.z

    // Materiales base (compartidos): pintura, luces y discos.
    const shared = {}
    model.traverse((o) => {
      if (!o.isMesh || o.userData.wire) return
      if (o.material.name === 'outer_link_surface__0') o.visible = false // plano auxiliar del original
      o.castShadow = !o.material.transparent
      o.receiveShadow = true
      shared[o.material.name] = o.material
    })
    for (const n of ['Projector_Source', 'SMD_LED', 'SMD_LED_Center']) {
      const m = shared[n]
      if (!m) continue
      m.emissive = new THREE.Color('#fff4e0')
      m.toneMapped = false
    }
    if (shared.Rotor) shared.Rotor.emissive = RED.clone()
    if (shared.Paint) {
      shared.Paint.color = new THREE.Color('#b30f0b')
      shared.Paint.roughness = 0.2
      shared.Paint.metalness = 0.1
      if ('clearcoat' in shared.Paint) {
        shared.Paint.clearcoat = 1
        shared.Paint.clearcoatRoughness = 0.04
      }
    }
    if (shared.Tires) shared.Tires.roughness = 0.8

    // Escáner de la diagnosis: malla de alambre roja, recortada a una franja que recorre la moto.
    const clipA = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)
    const clipB = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)
    const wireMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, clippingPlanes: [clipA, clipB] })
    wireMat.color.setRGB(3, 0.45, 0.3)
    const wires = []

    // Cada conjunto lleva su copia de los materiales, para poder atenuarlo o resaltarlo solo.
    model.updateMatrixWorld(true)
    const groups = {}
    const byName = {}
    for (const name of GROUPS) {
      let g = model.getObjectByName(name)
      if (!g) continue
      const mats = []
      const cache = new Map()
      g.traverse((o) => {
        if (!o.isMesh || o.userData.wire) return
        const src = o.material
        if (!cache.has(src)) {
          const m = src.userData.base ? src : src.clone()
          m.userData.base = m.userData.base ?? m.color.clone()
          cache.set(src, m)
          mats.push(m)
          ;(byName[m.name] ??= []).push(m)
        }
        o.material = cache.get(src)
        if (o.visible) {
          let w = o.children.find((c) => c.userData.wire)
          if (!w) {
            w = new THREE.Mesh(o.geometry, wireMat)
            w.userData.wire = true
            w.raycast = () => {}
            o.add(w)
          }
          w.material = wireMat
          w.visible = false
          wires.push(w)
        }
      })
      // Las ruedas giran sobre su eje: se cuelgan de un pivote en el centro de la rueda
      // (sin tocar la geometría, que viene cuantizada con su propia escala).
      if (name.startsWith('rueda')) {
        if (g.parent?.userData.pivot) g = g.parent
        else {
          const c = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3())
          const pivot = new THREE.Group()
          pivot.name = name + '-pivote'
          pivot.userData.pivot = true
          pivot.position.copy(c)
          g.parent.add(pivot)
          pivot.add(g)
          g.position.sub(c)
          g = pivot
        }
      }
      groups[name] = { obj: g, base: g.position.clone(), mats }
    }
    model.updateMatrixWorld(true)

    const offset = new THREE.Vector3(-center.x, -box.min.y, -center.z)
    const anchorOf = (groupName, matName, at = [0.5, 0.5, 0.5]) => {
      const g = groups[groupName]?.obj
      let found = null
      g?.traverse((o) => {
        if (!found && o.isMesh && !o.userData.wire && o.material.name === matName) found = o
      })
      if (!found) return null
      const b = new THREE.Box3().setFromObject(found)
      return new THREE.Vector3(...at.map((f, i) => b.min.getComponent(i) + (b.max.getComponent(i) - b.min.getComponent(i)) * f)).add(offset)
    }
    const hotspots = HOTSPOTS.map((h) => ({ ...h, pos: anchorOf(h.group, h.mat, h.at) })).filter((h) => h.pos)
    const headlight = anchorOf('direccion', 'Projector_Source') ?? anchorOf('direccion', 'SMD_LED')

    return {
      model,
      groups,
      byName,
      wires,
      clip: [clipA, clipB],
      hotspots,
      scale: LENGTH / L,
      L,
      offset,
      headlight,
      rearOffset: new THREE.Vector3(0, 0, 0.14 * L),
    }
  }, [scene])

  useFrame((state, delta) => {
    const p = tour.progress
    const t = state.clock.elapsedTime
    const g = rig.groups
    const motion = reducedMotion ? 0 : 1

    // Entrada: llega rodando desde atrás y frena; al pararse se enciende el faro.
    arrival.current = Math.min(1, arrival.current + delta / 1.8)
    const ar = 1 - Math.pow(1 - arrival.current, 3)
    const back = (1 - ar) * 3.4
    const lightsOn = THREE.MathUtils.smoothstep(arrival.current, 0.7, 1)

    const l0 = level(0, p)
    const l2 = level(S.neumaticos, p)
    const lb = level(S.frenos, p)
    const lt = level(S.transmision, p)
    const le = level(S.electricidad, p)
    const lc = level(S.cita, p)
    const sweep = diagSweep(p)
    const scanning = sweep > 0 && sweep < 1

    // Ruedas: giran con el scroll; en neumáticos la trasera se separa y gira sola.
    spin.current += delta * 2.4 * l2 * motion
    const roll = -(p * 22 + back / 0.3)
    if (g.ruedaDelantera) g.ruedaDelantera.obj.rotation.x = roll
    if (g.ruedaTrasera) {
      g.ruedaTrasera.obj.rotation.x = roll - spin.current
      g.ruedaTrasera.obj.position.copy(g.ruedaTrasera.base).addScaledVector(rig.rearOffset, l2)
    }

    // Resaltar el conjunto del servicio y atenuar el resto.
    const scanDim = scanning ? Math.sin(sweep * Math.PI) * 0.6 : 0
    for (const [name, part] of Object.entries(g)) {
      let dim = scanDim
      for (const [k, list] of Object.entries(FOCUS)) if (!list.includes(name)) dim += level(Number(k), p) * 0.6
      dim = Math.min(0.7, dim)
      for (const m of part.mats) {
        m.color.copy(m.userData.base).multiplyScalar(1 - dim)
        m.envMapIntensity = 1 - dim * 0.9
      }
    }

    // Frenos: los discos se calientan de naranja a rojo.
    for (const m of rig.byName.Rotor ?? []) {
      m.emissive.copy(ORANGE).lerp(RED, lb)
      m.emissiveIntensity = lb * (1.3 + Math.sin(t * 5) * 0.2 * motion)
    }
    for (const m of rig.byName.Brake_Pads ?? []) {
      m.emissive.copy(RED)
      m.emissiveIntensity = lb * 0.5
    }

    // Transmisión: la cadena late en rojo, como si corriera.
    for (const name of ['Chain_Outer_Plates', 'Chain_Inner_Plates', 'Chain_Rollers'])
      for (const m of rig.byName[name] ?? []) {
        m.emissive.copy(RED)
        m.emissiveIntensity = lt * (0.25 + 0.25 * Math.sin(t * 9) * motion)
      }

    // Electricidad: faro que pulsa y la instalación encendiéndose.
    const pulse = 0.5 + 0.5 * Math.sin(t * 6) * motion
    const glow = Math.max(lightsOn * 1.4, le * (5 + pulse * 5), lc * 6)
    for (const n of ['Projector_Source', 'SMD_LED', 'SMD_LED_Center']) for (const m of rig.byName[n] ?? []) m.emissiveIntensity = glow
    rig.byName.Electrical?.forEach((m, i) => {
      tmpColor.set('#ff8a2a')
      m.emissive.copy(tmpColor)
      m.emissiveIntensity = le * (0.4 + 0.8 * (0.5 + 0.5 * Math.sin(t * 5 - i * 1.3) * motion))
    })
    if (beam.current) beam.current.intensity = le * (30 + pulse * 15) + lc * 30 + lightsOn * l0 * 14

    // Diagnosis: franja de escáner de delante (+X) a atrás.
    const x = THREE.MathUtils.lerp(1.25, -1.25, THREE.MathUtils.smootherstep(sweep, 0, 1))
    const band = 0.16
    rig.clip[0].constant = -(x - band)
    rig.clip[1].constant = x + band
    for (const w of rig.wires) w.visible = scanning
    if (scanPlane.current) {
      scanPlane.current.visible = scanning
      scanPlane.current.position.x = x
      scanPlane.current.material.opacity = Math.sin(sweep * Math.PI) * 0.1
    }

    // Etiquetas de piezas: aparecen en el plano fijo de su escena.
    rig.hotspots.forEach((h, i) => {
      const el = labels.current[i]
      if (!el) return
      const v = level(h.scene, p)
      const show = v > 0.85
      el.style.opacity = show ? '1' : '0'
      el.style.pointerEvents = show ? 'auto' : 'none'
      if (!show) el.classList.remove('abierta')
    })

    if (container.current) {
      container.current.position.x = -back
      // Al pedir cita arranca: ralentí con una vibración muy leve.
      container.current.position.y = lc * motion * Math.sin(t * 52) * 0.0012
      const idle = Math.sin(t * 0.3) * 0.05 * l0 * motion
      const target = -Math.PI / 2 + idle + lc * 0.12
      container.current.rotation.y = reducedMotion ? target : THREE.MathUtils.damp(container.current.rotation.y, target, 4, delta)
    }
  })

  return (
    <>
      <group ref={container} rotation-y={-Math.PI / 2} scale={rig.scale}>
        <primitive object={rig.model} position={rig.offset} />
        {rig.headlight && (
          <group position={rig.headlight}>
            <primitive object={beamTarget} position={[0, -0.2 * rig.L, -2 * rig.L]} />
            <spotLight ref={beam} angle={0.42} penumbra={0.7} distance={9} decay={1.4} intensity={0} color="#fff1d6" target={beamTarget} />
          </group>
        )}
        {rig.hotspots.map((h, i) => (
          <Html key={h.label} position={h.pos} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => (labels.current[i] = el)}
              className="pieza group relative opacity-0 transition-opacity duration-300"
              onClick={(e) => e.currentTarget.classList.toggle('abierta')}
            >
              <span className="absolute -top-1.5 -left-1.5 block size-3 rounded-full border border-white/80 bg-agera shadow-[0_0_0_4px_rgb(225_37_27/0.25)]" />
              <span className={`absolute bottom-0 left-0 block h-10 w-px origin-bottom rotate-[35deg] bg-white/50 ${h.izq ? 'max-md:-rotate-[35deg]' : ''}`} />
              <span className={`absolute bottom-9 left-5 block w-max max-w-52 cursor-default rounded-md bg-noche/80 px-2.5 py-1.5 text-xs font-semibold text-hueso backdrop-blur-sm ${h.izq ? 'max-md:right-5 max-md:left-auto' : ''}`}>
                {h.label}
                <span className="pieza-tip hidden pt-0.5 font-normal text-niebla group-hover:block">{h.tip}</span>
              </span>
            </div>
          </Html>
        ))}
      </group>
      <mesh ref={scanPlane} position={[0, 0.66, 0]} rotation-y={Math.PI / 2} visible={false}>
        <planeGeometry args={[1.0, 1.4]} />
        <meshBasicMaterial color={[3, 0.4, 0.3]} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  )
}

useGLTF.preload(MOTO_URL, DRACO, false)
