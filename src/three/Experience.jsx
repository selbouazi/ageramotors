import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, MeshReflectorMaterial, PerformanceMonitor, Sparkles, useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { Suspense, useRef, useState } from 'react'
import * as THREE from 'three'
import { scenes } from '../scenes'
import { DIAG, diagSweep, level, shotBlend, tour } from '../scroll'
import { StudioEnvironment } from './Studio'
import { Moto } from './Moto'

export const BG = '#0e0f11'
const BG_COLOR = new THREE.Color(BG)
const NIGHT = new THREE.Color('#050506')
const UP = new THREE.Vector3(0, 1, 0)

/** Suelo de estudio: oscuro y con reflejo difuso (en móvil, solo sombra de contacto). */
function Floor({ rich }) {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        {rich ? (
          <MeshReflectorMaterial
            resolution={1024}
            blur={[500, 120]}
            mixBlur={1}
            mixStrength={3}
            mixContrast={1}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            roughness={0.92}
            metalness={0.25}
            color="#0c0d0f"
            mirror={0}
          />
        ) : (
          <meshStandardMaterial color="#0c0d0f" roughness={0.9} metalness={0.1} />
        )}
      </mesh>
      <ContactShadows position={[0, 0.003, 0]} opacity={0.85} scale={5} blur={2.2} far={1.4} resolution={1024} color="#000000" />
    </>
  )
}

/** Cámara guiada por el scroll: plano fijo y viaje suave al siguiente. */
function CameraRig({ reducedMotion, lights }) {
  const { size, scene } = useThree()
  const pos = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const smoothLook = useRef(new THREE.Vector3())
  const tmpA = useRef(new THREE.Vector3())
  const tmpB = useRef(new THREE.Vector3())
  const tmpC = useRef(new THREE.Vector3())
  const pointer = useRef({ x: 0, y: 0 })
  const started = useRef(false)

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const p = tour.progress
    const { a: ia, b: ib, t } = shotBlend(p, scenes.length)
    const A = scenes[ia].camera
    const B = scenes[ib].camera
    const aspect = size.width / size.height
    const portrait = aspect < 0.9
    const zoom = portrait ? Math.min(2.0, 0.92 / aspect) : aspect < 1.3 ? 1.25 : 1

    look.current.copy(tmpA.current.set(...A.target)).lerp(tmpB.current.set(...B.target), t)
    const off = tmpA.current.set(...A.position).sub(tmpC.current.set(...A.target))
    const offB = tmpB.current.set(...B.position).sub(tmpC.current.set(...B.target))
    off.lerp(offB, t).multiplyScalar(zoom)
    // Diagnosis: una vuelta completa y lenta alrededor de la moto, ligada al scroll.
    if (!reducedMotion) off.applyAxisAngle(UP, Math.PI * 2 * THREE.MathUtils.smootherstep(diagSweep(p), 0, 1))
    pos.current.copy(look.current).add(off)

    if (!reducedMotion && !portrait) {
      pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 2.5, delta)
      pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 2.5, delta)
      pos.current.x += pointer.current.x * 0.1
      pos.current.y += pointer.current.y * 0.06
    }

    const cam = state.camera
    const fov = THREE.MathUtils.lerp(A.fov, B.fov, t)
    if (reducedMotion || !started.current) {
      cam.position.copy(pos.current)
      smoothLook.current.copy(look.current)
      cam.fov = fov
      started.current = true
    } else {
      for (const k of ['x', 'y', 'z']) {
        cam.position[k] = THREE.MathUtils.damp(cam.position[k], pos.current[k], 4.5, delta)
        smoothLook.current[k] = THREE.MathUtils.damp(smoothLook.current[k], look.current[k], 4.5, delta)
      }
      cam.fov = THREE.MathUtils.damp(cam.fov, fov, 4.5, delta)
    }
    cam.lookAt(smoothLook.current)

    // El texto va a la izquierda (escritorio) o abajo (móvil): la moto se aparta.
    const w = size.width
    const h = size.height
    // En la portada del móvil sube un poco más, para que el título no la tape.
    if (portrait) cam.setViewOffset(w, h, 0, h * (0.16 + 0.11 * level(0, p, scenes.length)), w, h)
    else cam.setViewOffset(w, h, -w * 0.17, 0, w, h)
    cam.updateProjectionMatrix()

    // Escena del faro: se apaga el estudio.
    const dark = level(5, p, scenes.length)
    scene.background.copy(BG_COLOR).lerp(NIGHT, dark)
    scene.fog.color.copy(scene.background)
    // En vertical la cámara se aleja más: la niebla se aleja con ella.
    scene.fog.near = 4.5 * zoom
    scene.fog.far = 11 * zoom
    scene.environmentIntensity = 1.2 * (1 - dark * 0.9)
    // En la portada la luz principal «respira» muy despacio.
    const breath = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.1) * 0.08 * level(0, p, scenes.length)
    if (lights.key.current) lights.key.current.intensity = 85 * (1 + breath) * (1 - dark * 0.92) * (1 - level(DIAG, p, scenes.length) * 0.35)
    if (lights.rim.current) lights.rim.current.intensity = 2.6 * (1 - dark * 0.5)
  })
  return null
}

/** Avisa cuando la moto ya está pintada (para quitar el póster). */
function Ready({ onReady }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 3) onReady?.()
  })
  return null
}

function Loader() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute bottom-6 left-1/2 w-48 -translate-x-1/2 text-center text-xs text-white/60">
      Preparando la moto… {Math.round(progress)}&nbsp;%
      <div className="mt-2 h-px bg-white/15">
        <div className="h-full bg-agera transition-[width]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}

export default function Experience({ reducedMotion, onReady, frameloop = 'always' }) {
  const [rich, setRich] = useState(() => window.innerWidth >= 900)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, window.innerWidth >= 900 ? 1.75 : 1.5))
  const key = useRef()
  const rim = useRef()

  return (
    <>
      <Canvas
        frameloop={frameloop}
        style={{ touchAction: 'pan-y' }}
        dpr={dpr}
        shadows="percentage"
        gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
        camera={{ position: [3, 1.3, 3.4], fov: 28, near: 0.05, far: 60 }}
        onCreated={({ gl, scene }) => {
          gl.localClippingEnabled = true
          // Un punto más de exposición: el estudio sigue oscuro, pero la moto se lee mejor.
          gl.toneMappingExposure = 1.35
          scene.background = BG_COLOR.clone()
          scene.fog = new THREE.Fog(BG_COLOR.clone(), 4.5, 11)
        }}
      >
        <PerformanceMonitor
          bounds={() => [40, 58]}
          flipflops={3}
          onDecline={() => {
            setDpr((v) => Math.max(0.8, v - 0.25))
            setRich(false)
          }}
          onFallback={() => setRich(false)}
        />
        <CameraRig reducedMotion={reducedMotion} lights={{ key, rim }} />
        {/* Luz principal cenital con sombra y un contraluz frío que recorta la silueta. */}
        <spotLight
          ref={key}
          position={[1.2, 5.5, 2.2]}
          angle={0.5}
          penumbra={1}
          intensity={85}
          decay={2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
          color="#fff6ec"
        />
        {/* Contraluz rojo que dibuja el contorno de la moto. */}
        <directionalLight ref={rim} position={[-3.5, 2.6, -3.5]} intensity={2.6} color="#ff3a28" />
        <Suspense fallback={null}>
          <StudioEnvironment />
          <Moto reducedMotion={reducedMotion} />
          <Floor rich={rich} />
          {/* Polvo en suspensión dentro del haz de luz */}
          {!reducedMotion && <Sparkles count={rich ? 70 : 30} scale={[3.2, 2.2, 2.6]} position={[0.2, 1.3, 0.3]} size={2.2} speed={0.15} opacity={0.35} color="#ffe6c7" noise={0.6} />}
          <Ready onReady={onReady} />
        </Suspense>
        {rich ? (
          <EffectComposer multisampling={4} enableNormalPass={false}>
            <N8AO aoRadius={0.35} intensity={2.2} distanceFalloff={0.6} quality="medium" halfRes />
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={1.1} />
            <Vignette offset={0.35} darkness={0.45} />
            <ToneMapping mode={ToneMappingMode.AGX} />
            <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
          </EffectComposer>
        ) : (
          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} />
            <Vignette offset={0.35} darkness={0.45} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
      </Canvas>
      <Loader />
    </>
  )
}
