import { useState, type CSSProperties } from 'react'
import { Icon, type IconName } from './Icon'

type Level = { color: string; title: string; items: string[] }

const VIOLENTOMETRO: Level[] = [
  { color: '#f5c542', title: 'Ten cuidado', items: ['Bromas que hieren', 'Chantajes y mentiras', 'Celos y control', 'Ignorarte o ley del hielo', 'Humillarte o ridiculizarte'] },
  { color: '#f08a3c', title: 'Reacciona', items: ['Empujones y jaloneos', 'Pellizcos o arañazos', 'Cachetadas o golpes', 'Encerrarte o aislarte', 'Amenazas con objetos'] },
  { color: '#d92b5a', title: 'Necesitas ayuda urgente', items: ['Forzarte a una relación sexual', 'Amenazas de muerte', 'Agresiones físicas graves'] },
]

const ACOSOMETRO: Level[] = [
  { color: '#f5c542', title: 'Señales iniciales', items: ['Piropos o comentarios sobre tu cuerpo', 'Silbidos o miradas insistentes', 'Chistes sexuales que te incomodan'] },
  { color: '#f08a3c', title: 'Hostigamiento', items: ['Mensajes o llamadas insistentes', 'Seguirte o esperarte', 'Propuestas sexuales que no quieres'] },
  { color: '#d92b5a', title: 'Agresión', items: ['Roces o tocamientos sin tu permiso', 'Acorralarte o cerrarte el paso', 'Chantaje o exhibicionismo'] },
]

function ScaleDrawing({ levels }: { levels: Level[] }) {
  return (
    <div className="scale-draw">
      <span className="scale-top">▲ MAYOR GRAVEDAD</span>
      {[...levels].reverse().map((level) => (
        <div className="scale-level" key={level.title} style={{ '--level': level.color } as CSSProperties}>
          <span className="scale-bar" />
          <div><strong>{level.title}</strong><ul>{level.items.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
      ))}
      <span className="scale-top">▼ MENOR GRAVEDAD</span>
    </div>
  )
}

const SERVICES: { icon: IconName; title: string; text: string; call?: string }[] = [
  { icon: 'phone', title: 'Línea 123 Agencia Mujer', text: 'Un servicio en emergencia, gratuito y disponible las 24 horas del día. Encontrarás acompañamiento y asistencia especializada para acompañarte en una vida libre de violencias.', call: '123' },
  { icon: 'heart', title: 'Atención Psicológica y Jurídica', text: 'Te brindamos apoyo psicológico y jurídico si has sido víctima de violencias. Una de nuestras profesionales estará lista para escucharte y ofrecerte el acompañamiento que necesitas.' },
  { icon: 'home', title: 'Hogares de Acogida', text: 'Espacios temporales para que las mujeres en riesgo puedan estar seguras, junto con las personas que dependen de su cuidado.' },
  { icon: 'shield', title: 'Defensa Técnica', text: 'Apoyo en procesos legales y administrativos. Nuestro equipo te guiará en este momento difícil.' },
  { icon: 'book', title: 'Medidas de Atención', text: 'Apoyo económico hasta por seis meses, alojamiento seguro y soluciones para mujeres y sus familias.' },
]

/* Definiciones resumidas con palabras propias a partir del "Glosario de conceptos para la
   transversalización del enfoque de género" (Secretaría de las Mujeres, Alcaldía de Medellín, 2020). */
const GLOSSARY = [
  { term: 'Acciones afirmativas', text: 'Medidas que favorecen a personas o grupos discriminados o poco representados para reducir desigualdades sociales, culturales o económicas. Por ejemplo, becas o cuotas.' },
  { term: 'Acoso sexual', text: 'Perseguir, hostigar o asediar a alguien, con palabras o con el cuerpo, con fines sexuales que esa persona no aceptó, aprovechando una posición de poder o superioridad. La Ley 1257 de 2008 lo sanciona con prisión.' },
  { term: 'Brechas de género', text: 'Diferencias entre mujeres y hombres en el acceso a recursos, servicios, oportunidades y beneficios del desarrollo.' },
  { term: 'Daño contra la mujer', text: 'La ley distingue tres tipos: psicológico (intimidar, humillar o aislar para controlar), físico (poner en riesgo o afectar el cuerpo) y sexual (obligar a un contacto o a participar en actos sexualizados).' },
  { term: 'Derechos reproductivos', text: 'Derecho a decidir de forma libre e informada sobre la propia vida reproductiva, sin discriminación, coerción ni violencia, y a acceder a servicios de salud sexual y reproductiva.' },
  { term: 'Discriminación contra la mujer', text: 'Toda distinción, exclusión o restricción por ser mujer que reduzca o anule el reconocimiento y el ejercicio de sus derechos y libertades, sin importar su estado civil.' },
  { term: 'Empoderamiento', text: 'Proceso en el que las mujeres ganan confianza, conocimientos y poder de decisión sobre su propia vida. Se vive de manera personal y colectiva: nadie empodera a otra.' },
  { term: 'Enfoque de género', text: 'Una forma de mirar la realidad para ver los distintos papeles de mujeres y hombres y las relaciones de poder entre ellos, con el fin de superar las desigualdades.' },
  { term: 'Enfoque diferencial', text: 'Reconoce que ciertos grupos históricamente excluidos (por etnia, sexo, identidad de género, edad o discapacidad) necesitan una atención ajustada a su realidad.' },
  { term: 'Equidad', text: 'Dar un trato justo según las necesidades de cada persona para que la igualdad sea real en los hechos y no solo en la norma.' },
  { term: 'Feminicidio', text: 'Asesinato de una mujer motivado por el hecho de ser mujer, es decir, por discriminación de género.' },
  { term: 'Género', text: 'Los roles, oportunidades y relaciones que una sociedad asigna a mujeres y hombres. Es una construcción cultural y por eso puede transformarse.' },
  { term: 'Igualdad', text: 'Que mujeres y hombres tengan los mismos derechos y libertades ante la ley.' },
  { term: 'LGBTI', text: 'Sigla para referirse a personas lesbianas, gays, bisexuales, trans e intersexuales.' },
  { term: 'Machismo', text: 'Conjunto de creencias y conductas que exaltan lo masculino y la superioridad de los hombres sobre las mujeres, muchas veces con fuerza o violencia.' },
  { term: 'Misoginia', text: 'Odio o desprecio hacia las mujeres por el solo hecho de serlo.' },
  { term: 'Orientación sexual', text: 'Atracción emocional, afectiva o sexual duradera hacia otras personas. No es lo mismo que el sexo, la identidad de género ni la conducta sexual.' },
  { term: 'Patriarcado', text: 'Sistema social en el que la autoridad, el poder y las decisiones se concentran en los hombres, y que se sostiene mediante instituciones, costumbres y, a veces, la violencia.' },
  { term: 'Sexismo', text: 'Actitud o conducta que jerarquiza o discrimina a una persona por su sexo o identidad sexual. Cualquier persona puede ejercerla.' },
  { term: 'Sexo', text: 'Características biológicas con las que se identifica a una persona como mujer u hombre.' },
  { term: 'Sororidad', text: 'Alianza y apoyo entre mujeres para reducir las brechas frente a los hombres y construir relaciones entre iguales.' },
  { term: 'Tráfico de mujeres', text: 'Comercio de mujeres para explotarlas, ya sea como mano de obra barata o con fines sexuales. Les quita su libertad y vulnera sus derechos.' },
  { term: 'Violencia contra la mujer', text: 'Cualquier acción u omisión que cause o amenace con causar daño físico, sexual, psicológico, económico o patrimonial a una mujer por su condición de mujer, en el ámbito público o privado.' },
  { term: 'Violencia económica', text: 'Abusar o controlar el dinero y los recursos de una mujer, o premiarla o castigarla con dinero por su condición social, económica o política. Puede darse en la pareja, la familia o el trabajo.' },
].sort((a, b) => a.term.localeCompare(b.term, 'es'))

function GlossaryBody() {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const visible = GLOSSARY.filter((g) => !q || g.term.toLowerCase().includes(q) || g.text.toLowerCase().includes(q))
  return (
    <>
      <span className="modal-symbol"><Icon name="book" size={30} /></span>
      <span className="eyebrow">GLOSARIO DE DERECHOS</span>
      <h2>Conceptos clave</h2>
      <div className="search-box"><Icon name="search" /><input placeholder="Buscar un concepto" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      <div className="glossary-list">
        {visible.map((g) => <div className="glossary-item" key={g.term}><strong>{g.term}</strong><p>{g.text}</p></div>)}
        {visible.length === 0 && <p className="info-note">No encontramos ese concepto.</p>}
      </div>
      <p className="info-note">Fuente: Glosario de conceptos para la transversalización del enfoque de género. Secretaría de las Mujeres, Alcaldía de Medellín, 2020. Definiciones resumidas.</p>
    </>
  )
}

export function InfoModalBody({ tool }: { tool: string }) {
  if (tool === 'Violentómetro' || tool === 'Acosómetro') {
    const violent = tool === 'Violentómetro'
    return (
      <>
        <span className="modal-symbol"><Icon name={violent ? 'alert' : 'shield'} size={30} /></span>
        <span className="eyebrow">HERRAMIENTA DE IDENTIFICACIÓN</span>
        <h2>{tool}</h2>
        <p className="info-lead">Una regla para ubicar qué tan grave es lo que ocurre. Mientras más arriba, mayor es el riesgo.</p>
        <ScaleDrawing levels={violent ? VIOLENTOMETRO : ACOSOMETRO} />
        <p className="info-note">Ilustración de apoyo. Si te identificas con cualquier nivel, puedes pedir orientación.</p>
      </>
    )
  }
  if (tool === 'Rutas de atención') {
    return (
      <>
        <span className="modal-symbol"><Icon name="route" size={30} /></span>
        <span className="eyebrow">SECRETARÍA DE LAS MUJERES · MEDELLÍN</span>
        <h2>Rutas de atención</h2>
        <div className="service-list">
          {SERVICES.map((s) => (
            <div className="service-card" key={s.title}>
              <span><Icon name={s.icon} size={20} /></span>
              <div>
                <strong>{s.title}</strong>
                <p>{s.text}</p>
                {s.call && <a className="service-call" href={`tel:${s.call}`}>Llamar al {s.call}</a>}
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }
  if (tool === 'Glosario de derechos') return <GlossaryBody />
  return (
    <>
      <span className="modal-symbol"><Icon name="heart" size={32} /></span>
      <span className="eyebrow">RECURSO INFORMATIVO</span>
      <h2>{tool}</h2>
      <p>Esta herramienta te ayuda a reconocer señales, conocer tus derechos y encontrar rutas de apoyo. Recuerda: ninguna situación de violencia es tu culpa.</p>
      <div className="notice"><Icon name="heart" /><span><strong>No estás sola</strong><small>Puedes buscar apoyo cuando lo necesites.</small></span></div>
    </>
  )
}