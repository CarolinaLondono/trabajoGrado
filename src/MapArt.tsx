import { useLayoutEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './Icon'
import mapReference from './assets/medellin-mapa-referencia.png'

/** Ilustración del Valle de Aburrá aprobada para el prototipo.
 *  Las coordenadas de los puntos se expresan sobre la imagen de 721×682.
 *  Los nombres y teléfonos siguen siendo datos de ejemplo, no datos geográficos reales.
 */
export type MapPin = { name: string; category: string; phone: string; hours: string; x: number; y: number; color: string }

export const categoryIcon = (category: string): IconName =>
  ({ 'Punto Violeta': 'heart', 'Centro de Salud': 'plus', Escuchadero: 'phone', 'Comisaría/Fiscalía': 'shield' } as Record<string, IconName>)[category] ?? 'pin'

export function CityMap({ pins, selectedName, onSelect }: { pins: MapPin[]; selectedName: string; onSelect: (pin: MapPin) => void }) {
  const showApprovedBase = pins.length === 12 && selectedName === 'Punto Violeta San Antonio'
  const ordered = [...pins].sort((a, b) => Number(a.name === selectedName) - Number(b.name === selectedName))
  return (
    <svg className="map-svg map-approved" viewBox="0 0 721 682" preserveAspectRatio="xMidYMid meet" aria-label="Mapa ilustrado de Medellín y el Valle de Aburrá con puntos de atención" role="img">
      <defs>
        <filter id="approvedPinShadow" x="-60%" y="-60%" width="220%" height="240%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#55354b" floodOpacity=".22" />
        </filter>
      </defs>
      <image href={mapReference} x="0" y="0" width="721" height="682" preserveAspectRatio="none" />
      {!showApprovedBase && <rect x="0" y="0" width="721" height="682" fill="#FFF9F4" opacity=".68" pointerEvents="none" />}
      {ordered.map((pin) => {
        const selected = pin.name === selectedName
        return (
          <g
            key={pin.name}
            className="map-pin-svg"
            transform={`translate(${pin.x} ${pin.y})`}
            onClick={() => onSelect(pin)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(pin) } }}
            role="button"
            tabIndex={0}
            aria-label={`${pin.category}: ${pin.name}`}
          >
            <circle cx="0" cy="0" r="34" fill="transparent" />
            {/* Los marcadores ya están pintados en la imagen base aprobada.
                En filtros o al cambiar la selección dibujamos los activos
                y mantenemos el mapa visible de fondo. */}
            {!showApprovedBase && <g filter="url(#approvedPinShadow)">
              {selected && <circle r="36" cy="-5" fill={pin.color} fillOpacity=".16" />}
              <path d="M0 29 C-7 20 -22 7 -22 -6 A22 22 0 0 1 22 -6 C22 7 7 20 0 29Z" fill={pin.color} stroke="white" strokeWidth="4" />
              <g transform="translate(-12 -18)" style={{ color: '#fff' }}>
                <Icon name={categoryIcon(pin.category)} size={24} strokeWidth={2.2}/>
              </g>
            </g>}
          </g>
        )
      })}
    </svg>
  )
}

const FONT = "SF Pro Text, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"

/* =====================================================================
   Mapa de recorrido (herRoute): calles, río, parques y ruta estilo Maps.
   La ruta sigue las calles de la cuadrícula (origen Laureles → destino
   al otro lado del río). viewBox 400 x 340; las calles se extienden más
   allá del viewBox para rellenar pantallas anchas (overflow visible).
   ===================================================================== */

const ROUTE =
  'M70 250 L70 204 Q70 190 84 190 L136 190 Q150 190 150 176 L150 134 Q150 120 164 120 L241 120 Q255 120 255 106 L255 74 Q255 60 269 60 L345 60'
const ROUTE_RIVER = 'M312 -120 L305 -10 C290 70 320 150 298 230 S285 310 305 350 L310 480'

const H_ROADS = [
  { y: -60, w: 5 }, { y: -10, w: 5 }, { y: 25, w: 5 }, { y: 60, w: 9 }, { y: 92, w: 5 }, { y: 120, w: 9 }, { y: 155, w: 5 },
  { y: 190, w: 7 }, { y: 222, w: 5 }, { y: 250, w: 9 }, { y: 288, w: 5 }, { y: 325, w: 5 }, { y: 370, w: 5 },
]
const V_ROADS = [
  { x: -240, w: 5 }, { x: -170, w: 5 }, { x: -100, w: 5 }, { x: -40, w: 5 }, { x: 20, w: 5 }, { x: 70, w: 9 }, { x: 110, w: 5 },
  { x: 150, w: 9 }, { x: 215, w: 7 }, { x: 255, w: 9 }, { x: 345, w: 9 }, { x: 385, w: 5 }, { x: 440, w: 5 }, { x: 500, w: 5 },
  { x: 560, w: 5 }, { x: 620, w: 5 }, { x: 680, w: 5 },
]
const ROAD_PATHS = [
  ...H_ROADS.map((r) => ({ d: `M-300 ${r.y} H720`, w: r.w })),
  ...V_ROADS.map((r) => ({ d: `M${r.x} -140 V520`, w: r.w })),
]

export function RouteMapArt({ progress, bubble }: { progress: number | null; bubble: string }) {
  const routeRef = useRef<SVGPathElement>(null)
  const [dot, setDot] = useState<{ x: number; y: number } | null>(null)

  useLayoutEffect(() => {
    const path = routeRef.current
    if (!path || progress === null) { setDot(null); return }
    const point = path.getPointAtLength(path.getTotalLength() * progress)
    setDot({ x: point.x, y: point.y })
  }, [progress])

  return (
    <svg className="route-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa ilustrado del recorrido">
      {/* Zonas verdes */}
      <g fill="#dcedd2" stroke="#c9e0bd">
        <rect x="26" y="68" width="36" height="44" rx="8" />
        <rect x="160" y="130" width="46" height="50" rx="9" />
        <ellipse cx="182" cy="220" rx="24" ry="24" />
      </g>
      <ellipse cx="182" cy="220" rx="14" ry="14" fill="#e6f3dc" stroke="#c9e0bd" />

      {/* Río */}
      <path d={ROUTE_RIVER} fill="none" stroke="#b6dcea" strokeWidth="16" strokeLinecap="round" />
      <path d={ROUTE_RIVER} fill="none" stroke="#d6eff6" strokeWidth="8" strokeLinecap="round" />

      {/* Calles */}
      <g fill="none">{ROAD_PATHS.map((r) => <path key={`c-${r.d}`} d={r.d} stroke="#ddd2c8" strokeWidth={r.w + 2} />)}</g>
      <g fill="none">{ROAD_PATHS.map((r) => <path key={`f-${r.d}`} d={r.d} stroke="#ffffff" strokeWidth={r.w} />)}</g>

      {/* Nombres */}
      <g fontFamily={FONT} fontWeight="700" fill="#9b8f87" stroke="#fff" strokeWidth="2.4" paintOrder="stroke" textAnchor="middle" pointerEvents="none">
        <text x="112" y="123" fontSize="6.5">Av. San Juan</text>
        <text x="202" y="253" fontSize="6.5">Av. Nutibara</text>
        <text transform="translate(218 222) rotate(-90)" fontSize="6.5">Carrera 70</text>
        <text x="45" y="224" fontSize="8" letterSpacing=".6" fill="#8f847b">Laureles</text>
        <text x="182" y="222" fontSize="6.5" fill="#6f9a60">Estadio</text>
        <text transform="translate(308 150) rotate(-82)" fontSize="6.5" fill="#6fb3c8" fontStyle="italic">Río Medellín</text>
      </g>

      {/* Ruta */}
      <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path ref={routeRef} d={ROUTE} fill="none" stroke="#D7437C" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      {progress !== null && (
        <path d={ROUTE} pathLength={100} fill="none" stroke="#E4B6C7" strokeWidth="8" strokeLinejoin="round" strokeDasharray={`${progress * 100} 200`} />
      )}

      {/* Tiempo sobre la ruta */}
      <g transform="translate(150 156)">
        <rect x="-27" y="-11" width="54" height="22" rx="11" fill="#fff" stroke="#f0d3e1" strokeWidth="1.5" />
        <text textAnchor="middle" y="3.5" fontFamily={FONT} fontSize="9.5" fontWeight="800" fill="#D7437C">{bubble}</text>
      </g>

      {/* Origen */}
      <g transform="translate(70 250)">
        <circle r="11" fill="#C96891" opacity=".2" />
        <circle r="8" fill="#fff" stroke="#C96891" strokeWidth="4" />
      </g>

      {/* Destino */}
      <g transform="translate(345 60)">
        <ellipse cy="1" rx="8" ry="3" fill="#40304033" />
        <path d="M0 0 C-5 -9 -15 -16 -15 -27 A15 15 0 1 1 15 -27 C15 -16 5 -9 0 0Z" fill="#D7437C" stroke="#fff" strokeWidth="3" />
        <circle cy="-27" r="5.5" fill="#fff" />
      </g>

      {/* Tú */}
      {dot && (
        <g transform={`translate(${dot.x} ${dot.y})`}>
          <circle r="14" fill="#4b89ff" opacity=".22"><animate attributeName="r" values="11;20;11" dur="2s" repeatCount="indefinite" /><animate attributeName="opacity" values=".3;.05;.3" dur="2s" repeatCount="indefinite" /></circle>
          <circle r="8" fill="#4b89ff" stroke="#fff" strokeWidth="3.5" />
        </g>
      )}
    </svg>
  )
}
