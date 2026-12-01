import { useState } from 'react'
import { Icon, type IconName } from './Icon'

/**
 * Modo demostración de AMARA.
 * No se consultan ni se solicitan permisos del sistema operativo/navegador.
 * Los estados representan únicamente la interacción dentro del prototipo.
 */
export type PermissionId = 'location' | 'camera' | 'microphone' | 'notifications'
export type PermStatus = 'granted' | 'denied' | 'prompt' | 'unsupported'
type Status = Record<PermissionId, PermStatus>

const IDS: PermissionId[] = ['location', 'camera', 'microphone', 'notifications']
const INITIAL_STATUS: Status = {
  location: 'prompt',
  camera: 'prompt',
  microphone: 'prompt',
  notifications: 'prompt',
}

export function usePermissions() {
  const [status, setStatus] = useState<Status>(INITIAL_STATUS)

  // Estas funciones SOLO modifican el estado visual del prototipo.
  // No llaman a navigator.geolocation, getUserMedia ni Notification.requestPermission.
  const request = (id: PermissionId) => {
    setStatus((current) => ({ ...current, [id]: 'granted' }))
  }
  const requestAll = () => {
    setStatus({ location: 'granted', camera: 'granted', microphone: 'granted', notifications: 'granted' })
  }

  // Habilita el recorrido de demostración del botón SOS, no permisos reales.
  const sosReady = status.location === 'granted' && status.camera === 'granted' && status.microphone === 'granted'
  return { status, request, requestAll, sosReady }
}

const ITEMS: { id: PermissionId; icon: IconName; title: string; why: string }[] = [
  { id: 'location', icon: 'pin', title: 'Ubicación', why: 'Para compartir dónde estás con tus contactos y seguir tu recorrido.' },
  { id: 'camera', icon: 'camera', title: 'Cámara', why: 'Para tomar fotos en segundo plano durante una alerta SOS.' },
  { id: 'microphone', icon: 'mic', title: 'Micrófono', why: 'Para grabar audio breve durante una alerta SOS.' },
  { id: 'notifications', icon: 'bell', title: 'Notificaciones', why: 'Para avisarte del estado de tu alerta y de tu recorrido.' },
]

export default function PermissionsModal({ permissions, onClose }: { permissions: ReturnType<typeof usePermissions>; onClose: () => void }) {
  const { status, request, requestAll, sosReady } = permissions
  return (
    <div className="modal-backdrop">
      <section className="content-modal tall" role="dialog" aria-modal="true" aria-labelledby="perm-title">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><Icon name="close" /></button>
        <span className="modal-symbol"><Icon name="shield" size={30} /></span>
        <span className="eyebrow">PERMISOS NECESARIOS · DEMO</span>
        <h2 id="perm-title">Activa lo que necesita tu botón SOS</h2>
        <p>Simulación visual: estos botones no solicitan permisos reales ni acceden a los dispositivos de tu computador.</p>
        <div className="perm-list">
          {ITEMS.map((item) => {
            const state = status[item.id]
            return (
              <div className={`perm-row ${state === 'granted' ? 'granted' : ''}`} key={item.id}>
                <span><Icon name={item.icon} size={20} /></span>
                <div><strong>{item.title}</strong><small>{item.why}</small></div>
                {state === 'granted' ? (
                  <b className="perm-ok"><Icon name="check" size={15} /> Activo </b>
                ) : (
                  <button className="perm-btn" onClick={() => request(item.id)}>Permitir</button>
                )}
              </div>
            )
          })}
        </div>
        <button className="primary-button wide" onClick={sosReady ? onClose : requestAll}>
          {sosReady ? 'Listo' : 'Permitir todos'}
        </button>
        {!sosReady && <button className="text-button" onClick={onClose}>Ahora no</button>}
      </section>
    </div>
  )
}
