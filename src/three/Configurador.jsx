import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense, useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { MOTO_URL } from './Moto'
import { StudioEnvironment } from './Studio'

/** Copia propia de la moto con pintura y llantas cambiables (no toca la del recorrido). */
function MotoColor({ paint, wheels }) {
  const { scene } = useGLTF(MOTO_URL, false, true)
  const bike = useMemo(() => {
    const model = (scene.userData.moto ?? scene.getObjectByName('moto') ?? scene).clone(true)
    model.position.set(0, 0, 0)
    const paintMat = []
    const wheelMat = []
    const remove = []
    model.traverse((o) => {
      if (!o.isMesh) return
      if (o.userData.wire) return remove.push(o)
      if (o.material.name === 'outer_link_surface__0') o.visible = false
      // El color original se toma del material del recorrido (clone() pierde el Color guardado en userData).
      const src = o.material
      const m = src.clone()
      m.userData = {}
      if (src.userData.base?.isColor) m.color.copy(src.userData.base)
      m.envMapIntensity = 1
      if (m.emissive) m.emissiveIntensity = /SMD_LED|Projector/.test(m.name) ? 1.2 : 0
      if (m.name === 'Paint') paintMat.push(m)
      if (m.name === 'Wheels') wheelMat.push(m)
      o.material = m
      o.castShadow = true
    })
    remove.forEach((o) => o.removeFromParent())
    const box = new THREE.Box3().setFromObject(model)
    const c = box.getCenter(new THREE.Vector3())
    model.position.set(-c.x, -box.min.y, -c.z)
    const scale = 2.1 / box.getSize(new THREE.Vector3()).z
    return { model, paintMat, wheelMat, scale }
  }, [scene])

  useLayoutEffect(() => {
    bike.paintMat.forEach((m) => m.color.set(paint))
    bike.wheelMat.forEach((m) => m.color.set(wheels))
  }, [bike, paint, wheels])

  return (
    <group rotation-y={-Math.PI / 2} scale={bike.scale}>
      <primitive object={bike.model} />
    </group>
  )
}

export default function Configurador({ paint, wheels, running }) {
  return (
    <Canvas
      frameloop={running ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [2.55, 1.05, 2.4], fov: 30 }}
      style={{ touchAction: 'pan-y' }}
      gl={{ toneMapping: THREE.AgXToneMapping }}
      onCreated={(state) => {
        state.scene.background = new THREE.Color('#16171a')
        state.scene.environmentIntensity = 1.2
      }}
    >
      <spotLight position={[1.2, 5.5, 2.2]} angle={0.55} penumbra={1} intensity={90} decay={2} color="#fff6ec" />
      <directionalLight position={[3, 2, 4]} intensity={1.6} color="#ffffff" />
      <hemisphereLight args={["#ffffff", "#202024", 0.6]} />
      <directionalLight position={[-3.5, 2.2, -3.5]} intensity={3} color="#ff3524" />
      <Suspense fallback={null}>
        <StudioEnvironment resolution={256} />
        <MotoColor paint={paint} wheels={wheels} />
        <ContactShadows position={[0, 0.003, 0]} opacity={0.8} scale={5} blur={2.2} far={1.4} resolution={512} frames={1} />
      </Suspense>
      <OrbitControls
        target={[0, 0.6, 0]}
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 2.15}
        enableDamping
      />
    </Canvas>
  )
}
