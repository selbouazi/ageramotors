import { Environment, Lightformer } from '@react-three/drei'

/** Reflejos de estudio generados en local: tiras de luz como en una sesión de fotos de motos. */
export function StudioEnvironment({ resolution = 512 }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[3.5, 2, 1]} />
      <Lightformer form="rect" intensity={6} position={[-4, 1.6, 2]} rotation-y={Math.PI / 2.6} scale={[0.4, 5, 1]} />
      <Lightformer form="rect" intensity={6} position={[4, 1.6, 2]} rotation-y={-Math.PI / 2.6} scale={[0.4, 5, 1]} />
      <Lightformer form="rect" intensity={3} position={[0, 1.4, 5]} scale={[8, 0.3, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#e1251b" position={[0, 1, -6]} scale={[10, 1.2, 1]} />
      <Lightformer form="ring" intensity={2} position={[3, 3, -3]} scale={1.6} />
    </Environment>
  )
}
