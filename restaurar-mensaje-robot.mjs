import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const appPath = join(process.cwd(), 'src', 'App.tsx')
const cssPath = join(process.cwd(), 'src', 'amara-robot.css')
if (!existsSync(appPath) || !existsSync(cssPath)) {
  console.error('No encuentro src/App.tsx o src/amara-robot.css. Ejecuta el script desde mockup y comprueba que hayas instalado el robot.')
  process.exit(1)
}

const originalApp = readFileSync(appPath, 'utf8')
let app = originalApp
const oldHandler = "onClick={() => setScreen('guide')}"
const restoredHandler = "onClick={() => (aiHint ? setScreen('guide') : setAiHint(true))}"
const lines = app.split('\n')
let foundButton = false
let changed = false
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('className={`ai-fab')) {
    foundButton = true
    if (lines[i].includes(oldHandler)) {
      lines[i] = lines[i].replace(oldHandler, restoredHandler)
      changed = true
    } else if (!lines[i].includes(restoredHandler)) {
      console.error('El botón del robot utiliza otro manejador de clics; no cambiaré App.tsx por seguridad.')
      process.exit(1)
    }
  }
}
if (!foundButton || !app.includes('aiHint') || !app.includes('setAiHint') || !app.includes('ai-bubble')) {
  console.error('La estructura del botón flotante no coincide con la versión esperada. No se realizaron cambios.')
  process.exit(1)
}
app = lines.join('\n')
if (changed) {
  writeFileSync(appPath + '.respaldo-antes-mensaje', originalApp, 'utf8')
  writeFileSync(appPath, app, 'utf8')
}

const patchMarker = '/* AMARA: RESTAURAR BURBUJA DEL ASISTENTE */'
const patch = `\n${patchMarker}
/* Mantiene el robot nuevo; solo devuelve el aviso al primer clic. */
.app-shell .ai-fab .ai-bubble {
  display: block !important;
  position: absolute !important;
  z-index: 10 !important;
  bottom: 18px !important;
  top: auto !important;
  right: 84px !important;
  width: max-content !important;
  max-width: min(210px, calc(100vw - 108px)) !important;
  padding: 10px 13px !important;
  border: 1px solid #FABDD8 !important;
  border-radius: 16px !important;
  color: #302B30 !important;
  background: #FFF9F4 !important;
  box-shadow: 0 7px 18px rgba(110, 61, 80, .11) !important;
  font-size: 13px !important;
  font-weight: 500 !important;
  line-height: 1.25 !important;
  text-align: center !important;
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
  transform: translateX(10px) scale(.96) !important;
  transition: opacity .18s ease, transform .18s ease, visibility 0s linear .18s !important;
}
.app-shell .ai-fab .ai-bubble::after {
  content: '';
  position: absolute;
  top: 50%;
  bottom: auto;
  right: -7px;
  width: 12px;
  height: 12px;
  margin-top: -6px;
  border: solid #FABDD8;
  border-width: 1px 1px 0 0;
  background: #FFF9F4;
  transform: rotate(45deg);
}
.app-shell .ai-fab.hint .ai-bubble {
  opacity: 1 !important;
  visibility: visible !important;
  transform: translateX(0) scale(1) !important;
  transition-delay: 0s !important;
}
@media (prefers-reduced-motion: reduce) {
  .app-shell .ai-fab .ai-bubble { transition: none !important; }
}
`
const css = readFileSync(cssPath, 'utf8')
if (!css.includes(patchMarker)) {
  writeFileSync(cssPath + '.respaldo-antes-mensaje', css, 'utf8')
  writeFileSync(cssPath, css.trimEnd() + '\n' + patch, 'utf8')
}
console.log('Mensaje restaurado. Primer clic: ¿Necesitas orientación? Segundo clic: abrir Orientación. El nuevo robot se mantiene.')
