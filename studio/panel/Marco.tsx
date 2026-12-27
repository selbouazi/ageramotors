import { useEffect, useState } from 'react'
import { useClient, useCurrentUser, useWorkspace, type LayoutProps } from 'sanity'
import { Panel } from './Panel'

const API = { apiVersion: '2025-02-19' }
/** En vez de la pantalla de Sanity, la nuestra. Los formularios de siempre quedan para quien administra. */
export function Marco(p: LayoutProps) {
  const cliente = useClient(API), yo = useCurrentUser(), { auth } = useWorkspace(), [tecnico, setTecnico] = useState(false)
  useEffect(() => { document.documentElement.lang = 'es' }, [])
  if (tecnico) return <>{p.renderDefault(p)}<button type="button" onClick={() => setTecnico(false)} style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1000, padding: '12px 20px', borderRadius: 99, border: 0, background: '#e1251b', color: '#fff', font: '600 15px system-ui', cursor: 'pointer' }}>Volver al panel</button></>
  return (
    <Panel cliente={cliente as any} pie={
      <div className="fila" style={{ marginTop: 28, columnGap: 28, color: 'var(--niebla)' }}>
        {auth?.logout && <button type="button" className="mini" onClick={() => auth.logout?.()}>Cerrar sesión</button>}
        {yo?.roles.some((r) => r.name === 'administrator') && <button type="button" className="mini" onClick={() => setTecnico(true)}>Modo técnico</button>}
      </div>
    } />
  )
}
