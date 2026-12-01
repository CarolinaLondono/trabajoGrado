import './amara-robot.css'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Icon, type IconName } from './Icon'
import AuthScreen, { type User } from './Auth'
import { CityMap, RouteMapArt, categoryIcon, type MapPin } from './MapArt'
import PermissionsModal, { usePermissions } from './Permissions'
import { InfoModalBody } from './InfoContent'
import sosAprobado from './assets/sos-aprobado.png'
import './amara-orientacion.css'

type Screen = 'home' | 'map' | 'route' | 'info' | 'guide' | 'profile'
type SosState = 'idle' | 'contacts' | 'countdown' | 'active' | 'pin' | 'safe'
type Contact = { name: string; phone: string }
type QuickAccessId = 'contacts' | 'attention' | 'map' | 'route' | 'guide' | 'profile'
type Transport = 'walk' | 'car' | 'bus'
type Trip = { from: string; to: string; transport: Transport; minutes: number; km: number; startedAt?: number }
type SavedRoute = Trip & { id: string; name: string }

/* Cuando tengas el icono de hover del asistente, ponlo en /public y escribe aquí su ruta: '/ai-hover.png' */
const AI_HOVER_ICON: string | null = null

const demoContacts: Contact[] = [
  { name: 'Mamá', phone: '300 123 4567' },
  { name: 'Laura', phone: '315 987 6543' },
]
const demoSavedRoutes: SavedRoute[] = [
  { id: 'r1', name: 'Casa → Universidad', from: 'Casa · Laureles', to: 'Universidad', transport: 'bus', minutes: 35, km: 8.4 },
  { id: 'r2', name: 'Casa → Trabajo', from: 'Casa · Laureles', to: 'Trabajo · El Poblado', transport: 'car', minutes: 22, km: 7.1 },
  { id: 'r3', name: 'Universidad → Casa', from: 'Universidad', to: 'Casa · Laureles', transport: 'bus', minutes: 35, km: 8.4 },
]

const speeds: Record<Transport, number> = { walk: 4.8, bus: 18, car: 26 }
const transportLabel: Record<Transport, string> = { walk: 'A pie', car: 'Vehículo', bus: 'Transporte' }
const shortPlace = (place: string) => place.split('·')[0].trim() || place
const formatKm = (km: number) => km.toFixed(1).replace('.', ',')
const formatTime = (ms: number) => new Date(ms).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
const estimateTrip = (from: string, to: string, transport: Transport): Trip => {
  const seed = [...to.toLowerCase()].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const km = Math.round((3 + (seed % 80) / 10) * 10) / 10
  return { from, to, transport, km, minutes: Math.max(5, Math.round((km / speeds[transport]) * 60)) }
}

/* Datos de ejemplo: reemplazar por el corpus institucional verificado. Coordenadas x/y sobre el mapa ilustrado (viewBox 400x520). */
const pins: MapPin[] = [
  { name: 'Punto Violeta San Antonio', category: 'Punto Violeta', phone: '604 385 55 55', hours: '24 horas', x: 420, y: 331, color: '#A86AD9' },
  { name: 'Punto Violeta Laureles', category: 'Punto Violeta', phone: '604 385 55 55', hours: '24 horas', x: 210, y: 389, color: '#A86AD9' },
  { name: 'Punto Violeta Aranjuez', category: 'Punto Violeta', phone: '604 385 55 55', hours: '24 horas', x: 510, y: 219, color: '#A86AD9' },
  { name: 'Centro de Salud Metrosalud', category: 'Centro de Salud', phone: '604 511 75 05', hours: 'Lun–Sáb · 7:00–19:00', x: 451, y: 476, color: '#F04D8C' },
  { name: 'Metrosalud Robledo', category: 'Centro de Salud', phone: '604 511 75 05', hours: 'Lun–Sáb · 7:00–19:00', x: 249, y: 195, color: '#F04D8C' },
  { name: 'Metrosalud Belén', category: 'Centro de Salud', phone: '604 511 75 05', hours: 'Lun–Sáb · 7:00–19:00', x: 222, y: 476, color: '#F04D8C' },
  { name: 'Escuchadero Mujeres Seguras', category: 'Escuchadero', phone: '604 444 44 48', hours: 'Lun–Vie · 8:00–17:00', x: 277, y: 329, color: '#22B77F' },
  { name: 'Escuchadero Bello', category: 'Escuchadero', phone: '604 444 44 48', hours: 'Lun–Vie · 8:00–17:00', x: 365, y: 140, color: '#22B77F' },
  { name: 'Escuchadero Buenos Aires', category: 'Escuchadero', phone: '604 444 44 48', hours: 'Lun–Vie · 8:00–17:00', x: 508, y: 354, color: '#22B77F' },
  { name: 'Comisaría de Familia El Poblado', category: 'Comisaría/Fiscalía', phone: '604 385 55 55', hours: '24 horas', x: 503, y: 514, color: '#FF9C00' },
  { name: 'Comisaría de Familia Robledo', category: 'Comisaría/Fiscalía', phone: '604 385 55 55', hours: '24 horas', x: 145, y: 255, color: '#FF9C00' },
  { name: 'Comisaría de Familia Itagüí', category: 'Comisaría/Fiscalía', phone: '604 385 55 55', hours: '24 horas', x: 271, y: 598, color: '#FF9C00' },
]

const navItems: { id: Screen; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Inicio', icon: 'home' },
  { id: 'map', label: 'Mapa', icon: 'pin' },
  { id: 'route', label: 'HerRoute', icon: 'route' },
  { id: 'info', label: 'Información', icon: 'book' },
  { id: 'profile', label: 'Perfil', icon: 'user' },
]

const quickAccessOptions: { id: QuickAccessId; label: string; subtitle: string; icon: IconName; screen: Screen }[] = [
  { id: 'contacts', label: 'Contactos', subtitle: 'Red de confianza', icon: 'phone', screen: 'profile' },
  { id: 'attention', label: 'Rutas de atención', subtitle: 'Información verificada', icon: 'book', screen: 'info' },
  { id: 'map', label: 'Mapa de apoyo', subtitle: 'Servicios cercanos', icon: 'pin', screen: 'map' },
  { id: 'route', label: 'Iniciar HerRoute', subtitle: 'Recorrido seguro', icon: 'route', screen: 'route' },
  { id: 'guide', label: 'Orientación', subtitle: 'Acompañamiento guiado', icon: 'spark', screen: 'guide' },
  { id: 'profile', label: 'Mi configuración', subtitle: 'Seguridad y permisos', icon: 'settings', screen: 'profile' },
]


function TopBar({ name, onProfile }: { name: string; onProfile: () => void }) {
  const first = name.trim().split(/\s+/)[0] || name
  return (
    <header className="topbar">
      <button className="identity" onClick={onProfile} aria-label="Abrir perfil">
        <span className="avatar"><span>{first[0]?.toUpperCase()}</span></span>
        <span><strong>¡Hola, {first}!</strong><small>Nos alegra tenerte aquí.</small></span>
      </button>
    </header>
  )
}

function MiniMap({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`mini-map ${compact ? 'compact' : ''}`} aria-label="Mapa ilustrado del Valle de Aburrá">
      <span className="road r1" /><span className="road r2" /><span className="road r3" />
      <span className="river" />
      <span className="map-dot d1" /><span className="map-dot d2" /><span className="map-dot d3" />
      <span className="you-dot" />
      <span className="map-label">Medellín</span>
    </div>
  )
}

function SosButton({ onActivate, compact = false }: { onActivate: () => void; compact?: boolean }) {
  const [progress, setProgress] = useState(0)
  const interval = useRef<ReturnType<typeof setInterval> | null>(null)
  const started = useRef(0)

  const stop = () => {
    if (interval.current) clearInterval(interval.current)
    interval.current = null
    if (progress < 100) setProgress(0)
  }
  const start = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    started.current = Date.now()
    interval.current = setInterval(() => {
      const next = Math.min(100, ((Date.now() - started.current) / 3000) * 100)
      setProgress(next)
      if (next >= 100) {
        if (interval.current) clearInterval(interval.current)
        interval.current = null
        onActivate()
        setTimeout(() => setProgress(0), 300)
      }
    }, 30)
  }
  useEffect(() => () => { if (interval.current) clearInterval(interval.current) }, [])

  return (
    <div className={`sos-wrap ${compact ? 'compact' : ''}`}>
      <button
        className="sos-button"
        style={{ '--progress': `${progress * 3.6}deg` } as React.CSSProperties}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Mantener presionado tres segundos para activar SOS"
      >
        <img className="sos-artwork" src={sosAprobado} alt="" draggable={false} />
      </button>
      {!compact && <p className="sos-press-hint"><Icon name="handPointer" size={18} /><span>Mantén presionado durante <b>3 segundos</b></span></p>}
    </div>
  )
}

function Home({
  userName,
  setScreen,
  startSos,
  activeRoute,
  contacts,
  quickAccesses,
  setQuickAccesses,
}: {
  userName: string
  setScreen: (s: Screen) => void
  startSos: () => void
  activeRoute: Trip | null
  contacts: Contact[]
  quickAccesses: QuickAccessId[]
  setQuickAccesses: (items: QuickAccessId[]) => void
}) {
  const [customizing, setCustomizing] = useState(false)
  const [draftAccesses, setDraftAccesses] = useState<QuickAccessId[]>(quickAccesses)
  const openCustomizer = () => {
    setDraftAccesses(quickAccesses)
    setCustomizing(true)
  }
  const toggleAccess = (id: QuickAccessId) => {
    if (draftAccesses.includes(id)) setDraftAccesses(draftAccesses.filter((item) => item !== id))
    else if (draftAccesses.length < 2) setDraftAccesses([...draftAccesses, id])
  }
  return (
    <div className="page home-page">
      <TopBar name={userName} onProfile={() => setScreen('profile')} />
      <button className={`welcome-strip ${contacts.length === 0 ? 'warning' : ''}`} onClick={() => setScreen('profile')}>
        <span><Icon name="shield" size={20} /></span>
        <p><strong>{contacts.length ? 'Tu red está lista' : 'Configura tu red de confianza'}</strong><small>{contacts.length ? `${contacts.length} ${contacts.length === 1 ? 'contacto activo' : 'contactos activos'} de 3 posibles` : 'Agrega al menos un contacto para usar SOS'}</small></p>
        <Icon name={contacts.length ? 'check' : 'chevron'} size={18} />
      </button>

      <div className="quick-grid single">
        <button className="quick-card route-card" onClick={() => setScreen('route')}>
          <span className="route-card-art" aria-hidden="true"><Icon name="route" size={22} /></span>
          <div className="route-card-copy"><strong>Iniciar recorrido</strong><small>Activa tu seguimiento seguro</small></div>
          <span className="route-card-go"><Icon name="arrow" size={22} /></span>
        </button>
      </div>

      <section className="sos-section">
        <div className="sos-intro"><span className="eyebrow">EMERGENCIA</span><h1>Ayuda cuando<br />más la necesitas</h1></div>
        <SosButton onActivate={startSos} />
      </section>
      <div className="sos-location-notice"><Icon name="pin" size={17} /><p>Tu ubicación se compartirá con tus contactos de confianza.</p></div>

      {activeRoute && (
        <button className="active-route-home" onClick={() => setScreen('route')}>
          <div className="active-route-title">
            <span><Icon name="route" /></span>
            <div><small>RECORRIDO EN CURSO</small><h2>Mi ruta actual</h2></div>
            <i><b /> Activa</i>
          </div>
          <div className="active-route-stops">
            <span><Icon name="home" size={17} /><small>Origen</small><strong>{shortPlace(activeRoute.from)}</strong><em>{formatTime(activeRoute.startedAt ?? Date.now())}</em></span>
            <div><i /><i /><i /><Icon name={activeRoute.transport} size={20} /></div>
            <span><Icon name="pin" size={17} /><small>Destino</small><strong>{shortPlace(activeRoute.to)}</strong><em>{formatTime((activeRoute.startedAt ?? Date.now()) + activeRoute.minutes * 60000)}</em></span>
          </div>
          <div className="active-route-footer"><span><Icon name="clock" size={18} /><small>Tiempo estimado</small><strong>{activeRoute.minutes} min</strong></span><span><Icon name="shield" size={18} /><small>Seguimiento activo</small><strong>Tu ruta está sincronizada</strong></span><Icon name="chevron" size={19} /></div>
        </button>
      )}

      <section className="home-bottom">
        <div className="section-title"><div><span className="eyebrow">TU SEGURIDAD</span><h2>Accesos importantes</h2></div><button onClick={openCustomizer}>Modificar</button></div>
        <div className="security-grid">
          {quickAccesses.map((id) => {
            const access = quickAccessOptions.find((item) => item.id === id)!
            const subtitle = id === 'contacts' ? `${contacts.length} de 3 registrados` : access.subtitle
            return <button key={id} onClick={() => setScreen(access.screen)}><span><Icon name={access.icon} /></span><b>{access.label}</b><small>{subtitle}</small></button>
          })}
        </div>
      </section>
      {customizing && (
        <div className="modal-backdrop">
          <section className="content-modal access-modal">
            <button className="modal-close" onClick={() => setCustomizing(false)}><Icon name="close" /></button>
            <span className="eyebrow">PERSONALIZA TU INICIO</span>
            <h2>Elige tus accesos importantes</h2>
            <p>Selecciona hasta 2 opciones para tenerlas siempre a mano.</p>
            <div className="selection-count"><span>{draftAccesses.length} de 2 seleccionados</span><i><b style={{ width: `${draftAccesses.length * 50}%` }} /></i></div>
            <div className="access-options">
              {quickAccessOptions.map((access) => {
                const selected = draftAccesses.includes(access.id)
                return <button key={access.id} className={selected ? 'selected' : ''} disabled={!selected && draftAccesses.length === 2} onClick={() => toggleAccess(access.id)}><span><Icon name={access.icon} /></span><div><strong>{access.label}</strong><small>{access.subtitle}</small></div><i>{selected && <Icon name="check" size={14} />}</i></button>
              })}
            </div>
            <button className="primary-button wide" disabled={draftAccesses.length === 0} onClick={() => { setQuickAccesses(draftAccesses); setCustomizing(false) }}>Guardar cambios</button>
          </section>
        </div>
      )}
    </div>
  )
}

function MapScreen() {
  const categories = ['Todos', 'Punto Violeta', 'Centro de Salud', 'Escuchadero', 'Comisaría/Fiscalía']
  const [filter, setFilter] = useState('Todos')
  const [selected, setSelected] = useState(pins[0])
  const visible = filter === 'Todos' ? pins : pins.filter((p) => p.category === filter)
  const changeFilter = (category: string) => {
    setFilter(category)
    const next = category === 'Todos' ? pins : pins.filter((p) => p.category === category)
    if (!next.some((p) => p.name === selected.name)) setSelected(next[0])
  }
  return (
    <div className="page map-page">
      <div className="page-heading"><div><span className="eyebrow">ÁREA METROPOLITANA DEL VALLE DE ABURRÁ</span><h1>Encuentra apoyo cerca</h1></div><button className="icon-button" aria-label="Buscar puntos de atención"><Icon name="search" /></button></div>
      <div className="filter-row" role="tablist">{categories.map((category) => <button key={category} className={filter === category ? 'active' : ''} onClick={() => changeFilter(category)}>{category}</button>)}</div>
      <div className="full-map">
        <CityMap pins={visible} selectedName={selected.name} onSelect={setSelected} />
        <button className="locate" aria-label="Centrar en mi ubicación"><Icon name="route" size={20} /></button>
      </div>
      <article className={`place-card ${selected.category === 'Punto Violeta' ? 'point-violet' : ''}`}>
        <div className="place-icon" style={{ background: selected.color }}><Icon name={categoryIcon(selected.category)} /></div>
        <div className="place-copy"><span>{selected.category}</span><h2>{selected.name}</h2><div className="place-meta"><p><Icon name="phone" size={17} />{selected.phone}</p><p><Icon name="clock" size={17} />{selected.hours}</p></div></div>
        <button className="primary-button" onClick={() => window.alert('Simulación: se abriría la aplicación de mapas de tu dispositivo.')}>Cómo llegar <Icon name="arrow" size={18} /></button>
      </article>
      <p className="verified-note"><Icon name="shield" size={16} /> Información de atención verificada para fines del prototipo.</p>
    </div>
  )
}

const DEMO_TRIP_MS = 120000 // el recorrido de ejemplo avanza en 2 minutos

function RouteScreen({
  activeRoute,
  setActiveRoute,
  savedRoutes,
  setSavedRoutes,
}: {
  activeRoute: Trip | null
  setActiveRoute: (trip: Trip | null) => void
  savedRoutes: SavedRoute[]
  setSavedRoutes: (routes: SavedRoute[]) => void
}) {
  const [transport, setTransport] = useState<Transport>('walk')
  const [from, setFrom] = useState('Casa · Laureles')
  const [to, setTo] = useState('')
  const [missingTo, setMissingTo] = useState(false)
  const [trip, setTrip] = useState<Trip | null>(activeRoute)
  const [stage, setStage] = useState<'plan' | 'result' | 'active'>(activeRoute ? 'active' : 'plan')
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (stage !== 'active') return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [stage])

  const current = stage === 'active' ? activeRoute : trip
  const view = stage !== 'plan' && current ? stage : 'plan'
  const progress = view === 'active' && current?.startedAt ? Math.min(0.96, 0.08 + ((now - current.startedAt) / DEMO_TRIP_MS) * 0.88) : null
  const isSaved = !!current && savedRoutes.some((r) => r.from === current.from && r.to === current.to)

  const calculate = () => {
    if (!to.trim()) { setMissingTo(true); return }
    setMissingTo(false)
    setTrip(estimateTrip(from.trim() || 'Mi ubicación', to.trim(), transport))
    setStage('result')
  }
  const openSaved = (route: SavedRoute) => {
    setFrom(route.from)
    setTo(route.to)
    setTransport(route.transport)
    setMissingTo(false)
    setTrip({ from: route.from, to: route.to, transport: route.transport, minutes: route.minutes, km: route.km })
    setStage('result')
  }
  const toggleSaved = () => {
    if (!current) return
    if (isSaved) setSavedRoutes(savedRoutes.filter((r) => !(r.from === current.from && r.to === current.to)))
    else setSavedRoutes([...savedRoutes, { id: Date.now().toString(36), name: `${shortPlace(current.from)} → ${shortPlace(current.to)}`, from: current.from, to: current.to, transport: current.transport, minutes: current.minutes, km: current.km }])
  }
  const startTrip = () => {
    if (!trip) return
    setActiveRoute({ ...trip, startedAt: Date.now() })
    setNow(Date.now())
    setStage('active')
  }
  const finishTrip = () => { setActiveRoute(null); setStage('plan') }

  return (
    <div className="page route-page">
      <div className="page-heading"><div><span className="eyebrow">HerRoute</span><h1>Tu camino, más seguro</h1><p>Comparte tu recorrido y deja que tu red te acompañe.</p></div><span className="heading-mark"><Icon name="route" size={27} /></span></div>
      {view === 'plan' || !current ? (
        <>
          <section className="route-form panel">
            <div className="field-line"><span className="origin-dot" /><label>Tu ubicación<input value={from} onChange={(e) => setFrom(e.target.value)} /></label></div>
            <div className="field-connector" />
            <div className="field-line"><span className="destination-dot"><Icon name="pin" size={15} /></span><label>¿A dónde vas?<input placeholder="Escribe tu destino" value={to} onChange={(e) => { setTo(e.target.value); setMissingTo(false) }} onKeyDown={(e) => { if (e.key === 'Enter') calculate() }} /></label></div>
            {missingTo && <p className="field-hint" role="alert">Escribe a dónde vas para calcular el recorrido.</p>}
          </section>
          <section><h2 className="small-title">¿Cómo te desplazas?</h2><div className="transport-grid">{(['walk', 'car', 'bus'] as const).map((mode) => <button key={mode} className={transport === mode ? 'active' : ''} onClick={() => setTransport(mode)}><Icon name={mode} /><span>{transportLabel[mode]}</span></button>)}</div></section>
          <button className="primary-button wide" onClick={calculate}>Calcular recorrido <Icon name="arrow" /></button>

          <section className="saved-routes">
            <div className="section-title"><div><h2>Rutas guardadas</h2><p>Repite un recorrido con un toque.</p></div></div>
            {savedRoutes.length === 0 ? (
              <p className="saved-empty">Aún no tienes rutas guardadas. Calcula un recorrido y toca <b>Guardar esta ruta</b> para tenerlo siempre a mano.</p>
            ) : (
              <div className="saved-list">
                {savedRoutes.map((route) => (
                  <div className="saved-row" key={route.id}>
                    <button className="saved-main" onClick={() => openSaved(route)}>
                      <span className="saved-icon"><Icon name="bookmark" size={19} /></span>
                      <span className="saved-copy"><strong>{route.name}</strong><small>{transportLabel[route.transport]} · {route.minutes} min · {formatKm(route.km)} km</small></span>
                      <Icon name="chevron" size={18} />
                    </button>
                    <button className="saved-delete" aria-label={`Eliminar ${route.name}`} onClick={() => setSavedRoutes(savedRoutes.filter((r) => r.id !== route.id))}><Icon name="trash" size={17} /></button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="history"><div className="section-title"><h2>Recorridos recientes</h2><button>Ver todos</button></div><div className="history-row"><span><Icon name="route" /></span><div><strong>Universidad → Casa</strong><small>Ayer · 35 min · 8,4 km</small></div><i><Icon name="check" size={15} /></i></div></section>
          <section className="soft-panel"><Icon name="shield" /><div><strong>Seguimiento protegido</strong><p>Durante el recorrido verificaremos que sigas cerca de tu ruta y avisaremos si necesitas ayuda.</p></div></section>
        </>
      ) : (
        <>
          <div className="route-map"><RouteMapArt progress={progress} bubble={view === 'active' && progress !== null ? `${Math.max(1, Math.ceil(current.minutes * (1 - progress)))} min` : `${current.minutes} min`} /></div>
          <section className="trip-panel panel">
            <div className="trip-status"><span><Icon name={view === 'active' ? 'shield' : 'route'} /></span><div><small>{view === 'active' ? 'SEGUIMIENTO ACTIVO' : 'RUTA ENCONTRADA'}</small><h2>{view === 'active' ? 'Vas por buen camino' : `${shortPlace(current.from)} → ${shortPlace(current.to)}`}</h2></div>{view === 'active' && <i>Activa</i>}</div>
            <div className="trip-stats"><p><b>{current.minutes} min</b><small>Tiempo estimado</small></p><p><b>{formatKm(current.km)} km</b><small>Distancia</small></p><p><b>{formatTime((current.startedAt ?? now) + current.minutes * 60000)}</b><small>Llegada</small></p></div>
            <button className={`save-route ${isSaved ? 'saved' : ''}`} onClick={toggleSaved}><Icon name="bookmark" size={16} /> {isSaved ? 'Ruta guardada' : 'Guardar esta ruta'}</button>
            <button className={`primary-button wide ${view === 'active' ? 'secondary' : ''}`} onClick={view === 'active' ? finishTrip : startTrip}>{view === 'active' ? 'Finalizar recorrido' : 'Iniciar recorrido'} <Icon name={view === 'active' ? 'check' : 'arrow'} /></button>
          </section>
          {view === 'result' && <button className="text-button" onClick={() => setStage('plan')}>← Modificar recorrido</button>}
        </>
      )}
    </div>
  )
}

const guides = [
  { title: 'Salud sexual y reproductiva', text: 'Decisiones informadas, autocuidado y acceso a servicios.', icon: 'heart' as IconName, color: 'lilac' },
  { title: 'Rutas de atención', text: 'Conoce dónde y cómo pedir ayuda según tu situación.', icon: 'route' as IconName, color: 'rose' },
  { title: 'Glosario de derechos', text: 'Conceptos claros sobre violencias, acoso y protección.', icon: 'book' as IconName, color: 'mint' },
]

function InfoScreen() {
  const [tool, setTool] = useState<string | null>(null)
  return (
    <div className="page info-page">
      <div className="page-heading"><div><span className="eyebrow">INFORMACIÓN PARA TI</span><h1>Conocer también protege</h1><p>Recursos claros y confiables para tomar decisiones.</p></div><span className="heading-mark"><Icon name="book" size={27} /></span></div>
      <div className="guide-stack">
        {guides.map((guide) => <button key={guide.title} className="guide-card" onClick={() => setTool(guide.title)}><span className={guide.color}><Icon name={guide.icon} /></span><div><h2>{guide.title}</h2><p>{guide.text}</p></div><Icon name="chevron" size={19} /></button>)}
      </div>
      <h2 className="small-title">Herramientas de identificación</h2>
      <div className="tools-grid">
        <button onClick={() => setTool('Acosómetro')}><span className="scale-art"><i /><i /><i /></span><strong>Acosómetro</strong><small>Identifica señales de acoso</small></button>
        <button onClick={() => setTool('Violentómetro')}><span className="scale-art warm"><i /><i /><i /></span><strong>Violentómetro</strong><small>Reconoce niveles de violencia</small></button>
      </div>
      <section className="help-banner"><Icon name="phone" /><div><strong>¿Necesitas ayuda inmediata?</strong><p>Consulta líneas y canales oficiales de atención.</p></div><Icon name="chevron" /></section>
      {tool && (
        <div className="modal-backdrop" onClick={() => setTool(null)}>
          <article className="content-modal tall" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setTool(null)}><Icon name="close" /></button>
            <InfoModalBody tool={tool} />
            <button className="primary-button wide" onClick={() => setTool(null)}>Entendido</button>
          </article>
        </div>
      )}
    </div>
  )
}
/* Datos de ejemplo de la orientación: reemplazar por la respuesta del motor RAG y las fuentes verificadas */
const demoOrientation = {
  steps: [
    'Ve a un lugar en el que te sientas segura y, si puedes, avisa a una persona de confianza.',
    'Guarda mensajes, capturas o registros, solo si puedes hacerlo sin riesgo.',
    'Acude a un Punto Violeta para recibir orientación y acompañamiento.',
    'Si decides denunciar, puedes hacerlo ante la Fiscalía o la Comisaría de Familia.',
  ],
  route: [
    { entity: 'Punto Violeta', does: 'Te escucha, te orienta y te acompaña hacia la entidad que corresponda.' },
    { entity: 'Comisaría de Familia', does: 'Dicta medidas de protección cuando la agresión ocurre en el entorno familiar.' },
    { entity: 'Fiscalía', does: 'Recibe tu denuncia y da inicio a la investigación penal.' },
  ],
  nearbyCategories: ['Punto Violeta', 'Comisaría/Fiscalía', 'Escuchadero'],
  rights: [
    { text: 'Tienes derecho a una vida libre de violencias y a recibir orientación y atención.', source: 'Ley 1257 de 2008' },
    { text: 'La violencia en el entorno familiar puede dar lugar a medidas de protección.', source: 'Ley 294 de 1996' },
  ],
}
const nearbyPins = demoOrientation.nearbyCategories.flatMap((c) => pins.find((p) => p.category === c) ?? [])

function GuideScreen() {
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(false)
  const options = step === 1 ? ['Acoso', 'Violencia física', 'Violencia psicológica', 'Violencia digital', 'No estoy segura'] : step === 2 ? ['Lugar público', 'Lugar privado', 'Trabajo o estudio', 'Entorno digital'] : ['Pareja o expareja', 'Familiar', 'Conocido/a', 'Persona desconocida']
  const advance = () => {
    if (step < 4) setStep(step + 1)
    else {
      setLoading(true)
      setTimeout(() => { setLoading(false); setResult(true) }, 1400)
    }
  }
  if (loading) return <div className="page centered-state"><span className="thinking"><Icon name="spark" size={34} /></span><h1>Estamos preparando tu orientación</h1><p>Revisamos información confiable para acompañarte con claridad y cuidado.</p><div className="loading-dots"><i /><i /><i /></div></div>
  if (result) return (
    <div className="page guide-page">
      <div className="result-hero"><span><Icon name="heart" size={28} /></span><small>ORIENTACIÓN PERSONALIZADA</small><h1>Gracias por confiar en este espacio</h1><p>Lo que describes podría requerir apoyo y acompañamiento. No es tu culpa.</p></div>
      <section className="result-section"><span>01</span><div><h2>Resumen de tu situación</h2><p>Esto es lo que entendimos. Si algo no es correcto, puedes corregirlo.</p><ul><li><b>Tipo de evento:</b> {answers[1]}</li><li><b>Lugar:</b> {answers[2]}</li><li><b>Relación:</b> {answers[3]}</li></ul><button className="text-button" onClick={() => { setResult(false); setStep(1) }}>Corregir mis respuestas</button></div></section>
      <section className="result-section"><span>02</span><div><h2>Pasos recomendados</h2><ol>{demoOrientation.steps.map((s) => <li key={s}>{s}</li>)}</ol></div></section>
      <section className="result-section"><span>03</span><div><h2>Ruta de atención</h2><ul>{demoOrientation.route.map((r) => <li key={r.entity}><b>{r.entity}:</b> {r.does}</li>)}</ul></div></section>
      <section className="result-section"><span>04</span><div><h2>Lugares cercanos</h2><div className="result-places">{nearbyPins.map((p) => <article className="result-place" key={p.name}><div className="place-icon" style={{ background: p.color }}><Icon name={categoryIcon(p.category)} /></div><div className="place-copy"><span>{p.category}</span><h2>{p.name}</h2><div className="place-meta"><p><Icon name="phone" size={17} />{p.phone}</p><p><Icon name="clock" size={17} />{p.hours}</p></div></div></article>)}</div></div></section>
      <section className="result-section"><span>05</span><div><h2>Derechos y normas relacionados</h2><ul>{demoOrientation.rights.map((r) => <li key={r.source}>{r.text}<small className="result-source">Fuente: {r.source}</small></li>)}</ul></div></section>
      <div className="legal-note"><Icon name="alert" /><p><strong>Aviso de alcance.</strong> Esta orientación es informativa y no reemplaza asesoría jurídica, médica ni atención de emergencia.</p></div>
      <button className="primary-button wide" onClick={() => { setResult(false); setStep(1); setAnswers({}) }}>Finalizar orientación</button>
    </div>
  )
  return (
    <div className="page guide-page">
      <div className="page-heading"><div><span className="eyebrow">ORIENTACIÓN CONFIDENCIAL</span><h1>Cuéntanos a tu ritmo</h1><p>Tus respuestas nos ayudan a mostrarte información más útil.</p></div><span className="heading-mark"><Icon name="spark" size={27} /></span></div>
      <div className="progress-head"><span>Paso {step} de 4</span><b>{step * 25}%</b></div><div className="progress-bar"><i style={{ width: `${step * 25}%` }} /></div>
      {step < 4 ? <section className="question-card"><span className="step-number">0{step}</span><h2>{step === 1 ? '¿Qué tipo de situación ocurrió?' : step === 2 ? '¿Dónde ocurrió?' : '¿Qué relación tienes con la persona?'}</h2><p>Selecciona la opción que más se acerque.</p><div className="option-list">{options.map((option) => <button key={option} className={answers[step] === option ? 'active' : ''} onClick={() => setAnswers({ ...answers, [step]: option })}><span>{answers[step] === option && <Icon name="check" size={15} />}</span>{option}</button>)}</div></section> :
        <section className="question-card"><span className="step-number">04</span><h2>¿Quieres contarnos un poco más?</h2><p>Este campo es opcional. No incluyas datos personales si no te sientes cómoda.</p><textarea rows={7} placeholder="Describe la situación con tus propias palabras…" /></section>}
      <div className="form-actions">{step > 1 && <button className="back-button" onClick={() => setStep(step - 1)}>Atrás</button>}<button className="primary-button" disabled={step < 4 && !answers[step]} onClick={advance}>{step === 4 ? 'Ver mi orientación' : 'Continuar'} <Icon name="arrow" /></button></div>
      <p className="privacy-note"><Icon name="lock" size={15} /> Este prototipo no guarda ni envía tus respuestas.</p>
    </div>
  )
}

function ProfileScreen({ user, contacts, setContacts, onLogout, onOpenPermissions }: { user: User; contacts: Contact[]; setContacts: (contacts: Contact[]) => void; onLogout: () => void; onOpenPermissions: () => void }) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [draftContact, setDraftContact] = useState<Contact>({ name: '', phone: '' })
  const editing = editingIndex !== null
  const openContact = (index?: number) => {
    if (typeof index === 'number') {
      setEditingIndex(index)
      setDraftContact(contacts[index])
    } else {
      setEditingIndex(-1)
      setDraftContact({ name: '', phone: '' })
    }
  }
  const closeContact = () => setEditingIndex(null)
  const saveContact = () => {
    if (editingIndex === -1) setContacts([...contacts, draftContact])
    else if (editingIndex !== null) setContacts(contacts.map((contact, index) => index === editingIndex ? draftContact : contact))
    closeContact()
  }
  const safetyPercent = contacts.length === 0 ? 45 : 55 + contacts.length * 15
  return (
    <div className="page profile-page">
      <div className="profile-hero"><span className="avatar large"><span>{user.name.trim()[0]?.toUpperCase()}</span></span><div><span className="eyebrow">MI PERFIL</span><h1>{user.name}</h1><p>{user.email}</p></div><button className="icon-button"><Icon name="edit" /></button></div>
      <section className={`safety-score ${contacts.length === 0 ? 'incomplete' : ''}`}><span><Icon name="shield" size={27} /></span><div><strong>{contacts.length ? 'Tu red de seguridad está activa' : 'Tu red necesita un contacto'}</strong><p>{contacts.length ? `${contacts.length} ${contacts.length === 1 ? 'persona puede' : 'personas pueden'} recibir tus alertas.` : 'SOS estará disponible cuando agregues a alguien de confianza.'}</p></div><b>{safetyPercent}%</b></section>
      <div className="section-title"><div><h2>Contactos de emergencia</h2><p>{contacts.length} de 3 registrados · mínimo 1 para SOS</p></div>{contacts.length < 3 && <button onClick={() => openContact()}>Agregar</button>}</div>
      {contacts.length === 0 && <button className="empty-contacts" onClick={() => openContact()}><span><Icon name="plus" /></span><strong>Agrega tu primer contacto</strong><small>Puede ser una persona cercana y de confianza.</small></button>}
      <div className="contact-list">{contacts.map((contact, index) => <div className="contact-row" key={`${contact.phone}-${index}`}><span>{contact.name[0]}</span><div><strong>{contact.name}</strong><small>{contact.phone}</small></div><button aria-label={`Editar a ${contact.name}`} onClick={() => openContact(index)}><Icon name="edit" size={17} /></button><button aria-label={`Eliminar a ${contact.name}`} onClick={() => setContacts(contacts.filter((_, i) => i !== index))}><Icon name="close" size={18} /></button></div>)}</div>
      <h2 className="small-title">Seguridad y privacidad</h2>
        <div className="settings-list">
        {[
          ['lock', 'Cambiar PIN de seguridad', 'PIN de 4 dígitos'],
          ['shield', 'Permisos de la aplicación', 'Ubicación, cámara, micrófono y notificaciones'],
          ['book', 'Tratamiento de datos', 'Consulta nuestra política'],
          ['settings', 'Preferencias', 'Idioma y accesibilidad'],
        ].map(([icon, title, subtitle]) => <button key={title} onClick={title === 'Permisos de la aplicación' ? onOpenPermissions : undefined}><span><Icon name={icon as IconName} /></span><div><strong>{title}</strong><small>{subtitle}</small></div><Icon name="chevron" size={18} /></button>)}
      </div>
      <button className="logout-button" onClick={onLogout}><Icon name="logout" size={18} /> Cerrar sesión</button>
      <p className="version">HerRoute · Prototipo interactivo v1.0</p>
      {editing && <div className="modal-backdrop"><form className="content-modal" onSubmit={(e) => { e.preventDefault(); saveContact() }}><button type="button" className="modal-close" onClick={closeContact}><Icon name="close" /></button><span className="eyebrow">{editingIndex === -1 ? 'NUEVO CONTACTO' : 'EDITAR CONTACTO'}</span><h2>{editingIndex === -1 ? 'Agrega a alguien de confianza' : 'Actualiza sus datos'}</h2><label>Nombre<input required value={draftContact.name} onChange={(e) => setDraftContact({ ...draftContact, name: e.target.value })} placeholder="Nombre del contacto" /></label><label>Celular<input required value={draftContact.phone} onChange={(e) => setDraftContact({ ...draftContact, phone: e.target.value })} placeholder="300 000 0000" /></label><button className="primary-button wide" type="submit">Guardar contacto</button></form></div>}
    </div>
  )
}

function SosFlow({ state, setState, contactCount, manageContacts, pinCode }: { state: SosState; setState: (s: SosState) => void; contactCount: number; manageContacts: () => void; pinCode: string }) {
  const [count, setCount] = useState(5)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState(false)
  useEffect(() => {
    if (state !== 'countdown') return
    if (count === 0) { setState('active'); return }
    const timer = setTimeout(() => setCount(count - 1), 1000)
    return () => clearTimeout(timer)
  }, [count, state, setState])
  useEffect(() => { if (state === 'countdown') setCount(5) }, [state])
  if (state === 'idle') return null
  const verifyPin = () => {
    if (pin === pinCode) { setPinError(false); setState('safe') }
    else { setPinError(true); setPin('') }
  }
  return (
    <div className={`sos-overlay ${state === 'active' ? 'danger' : ''}`}>
      {state === 'contacts' && <div className="sos-modal"><span className="modal-symbol"><Icon name="phone" size={30} /></span><span className="eyebrow">CONFIGURACIÓN NECESARIA</span><h1>Agrega un contacto de confianza</h1><p>Para enviar una alerta SOS necesitas al menos una persona registrada. Puedes agregar hasta tres.</p><button className="primary-button wide" onClick={manageContacts}>Administrar contactos</button><button className="text-button" onClick={() => setState('idle')}>Ahora no</button></div>}
      {state === 'countdown' && <div className="sos-modal"><span className="count-ring">{count}</span><span className="eyebrow">ACTIVANDO ALERTA</span><h1>Estamos por avisar a tu red</h1><p>Compartiremos tu ubicación con {contactCount} {contactCount === 1 ? 'contacto' : 'contactos'} de confianza.</p><button className="cancel-button" onClick={() => setState('idle')}>Cancelar alerta</button></div>}
      {state === 'active' && <div className="sos-modal"><span className="sent-icon"><Icon name="check" size={34} /></span><span className="eyebrow">ALERTA ENVIADA</span><h1>Tu red ya fue notificada</h1><p>Estamos compartiendo tu ubicación en tiempo real.</p><div className="alert-status"><p><span><Icon name="pin" /></span><b>Ubicación compartida</b><Icon name="check" /></p><p><span><Icon name="phone" /></span><b>{contactCount} {contactCount === 1 ? 'contacto notificado' : 'contactos notificados'}</b><Icon name="check" /></p></div><button className="cancel-button" onClick={() => setState('pin')}>Estoy a salvo · Cancelar</button></div>}
      {state === 'pin' && <div className="sos-modal"><span className="modal-symbol"><Icon name="lock" size={30} /></span><h1>Confirma que estás a salvo</h1><p>Ingresa el PIN de 4 dígitos que creaste al registrarte.</p><input className="pin-input" maxLength={4} inputMode="numeric" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setPinError(false) }} placeholder="••••" />{pinError && <small className="auth-error" role="alert">PIN incorrecto. Inténtalo de nuevo.</small>}<button className="primary-button wide" disabled={pin.length < 4} onClick={verifyPin}>Confirmar PIN</button><button className="text-button" onClick={() => setState('active')}>Volver</button></div>}
      {state === 'safe' && <div className="sos-modal"><span className="safe-icon"><Icon name="heart" size={35} /></span><span className="eyebrow">ALERTA FINALIZADA</span><h1>Nos alegra saber que estás a salvo</h1><p>Tus contactos recibieron una notificación de tranquilidad.</p><button className="primary-button wide" onClick={() => { setPin(''); setPinError(false); setState('idle') }}>Volver al inicio</button></div>}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [screen, setScreen] = useState<Screen>('home')
  const [sosState, setSosState] = useState<SosState>('idle')
  const [activeRoute, setActiveRoute] = useState<Trip | null>(null)
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [quickAccesses, setQuickAccesses] = useState<QuickAccessId[]>(['attention', 'contacts'])

  const permissions = usePermissions()
  const [permissionsOpen, setPermissionsOpen] = useState(false)
  const [aiHint, setAiHint] = useState(false)
  useEffect(() => { setAiHint(false) }, [screen])
  useEffect(() => {
    if (!aiHint) return
    const timer = setTimeout(() => setAiHint(false), 5000)
    return () => clearTimeout(timer)
  }, [aiHint])
  
  const handleAuthenticated = (account: User, isNew: boolean) => {
    setPermissionsOpen(true)
    setUser(account)
    setContacts(isNew ? [] : demoContacts)
    setSavedRoutes(isNew ? [] : demoSavedRoutes)
    setScreen('home')
  }
  const logout = () => {
    setUser(null)
    setSosState('idle')
    setActiveRoute(null)
    setScreen('home')
  }
  
    const startSos = () => {
    if (!contacts.length) setSosState('contacts')
    else if (!permissions.sosReady) setPermissionsOpen(true)
    else setSosState('countdown')
  }

  if (!user) return <AuthScreen onAuthenticated={handleAuthenticated} />

  return (
    <div className="app-shell">
      <main>
        {screen === 'home' && <Home userName={user.name} setScreen={setScreen} startSos={startSos} activeRoute={activeRoute} contacts={contacts} quickAccesses={quickAccesses} setQuickAccesses={setQuickAccesses} />}
        {screen === 'map' && <MapScreen />}
        {screen === 'route' && <RouteScreen activeRoute={activeRoute} setActiveRoute={setActiveRoute} savedRoutes={savedRoutes} setSavedRoutes={setSavedRoutes} />}
        {screen === 'info' && <InfoScreen />}
        {screen === 'guide' && <GuideScreen />}
        {screen === 'profile' && <ProfileScreen user={user} contacts={contacts} setContacts={setContacts} onLogout={logout} onOpenPermissions={() => setPermissionsOpen(true)} />}
      </main>
      <nav className="bottom-nav" aria-label="Navegación principal">
        {navItems.map((item) => <button key={item.id} className={screen === item.id ? 'active' : ''} onClick={() => setScreen(item.id)}><span><Icon name={item.icon} /></span><small>{item.label}</small></button>)}
      </nav>
        {screen !== 'guide' && (
        <button className={`ai-fab ${aiHint ? 'hint' : ''} ${AI_HOVER_ICON ? 'has-hover-art' : ''}`} onClick={() => (aiHint ? setScreen('guide') : setAiHint(true))} aria-label="Orientación">
          <span className="ai-bubble">¿Necesitas<br />orientación?</span>
          <span className="ai-orb">
            <span className="ai-idle">
              <span className="bot-antenna"><i /><i /></span>
              <span className="bot-head"><span className="bot-face"><i /><i /></span></span>
              <span className="bot-hand left" /><span className="bot-hand right" />
              <span className="bot-book"><i /><i /></span>
            </span>
            {AI_HOVER_ICON && <img className="ai-art-hover" src={AI_HOVER_ICON} alt="" />}
          </span>
        </button>
      )}
      {permissionsOpen && <PermissionsModal permissions={permissions} onClose={() => setPermissionsOpen(false)} />}
      <SosFlow state={sosState} setState={setSosState} contactCount={contacts.length} pinCode={user.pin} manageContacts={() => { setSosState('idle'); setScreen('profile') }} />
    </div>
  )
}
