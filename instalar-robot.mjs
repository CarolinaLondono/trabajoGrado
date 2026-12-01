import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const source = join(process.cwd(), 'src', 'App.tsx')
if (!existsSync(source)) {
  console.error('No encontré src/App.tsx. Abre la terminal en la carpeta mockup.')
  process.exit(1)
}
if (!existsSync(join(process.cwd(), 'src', 'amara-robot.css')) ||
    !existsSync(join(process.cwd(), 'src', 'assets', 'amara-robot-sin-mensaje.png'))) {
  console.error('Faltan amara-robot.css o assets/amara-robot-sin-mensaje.png dentro de src.')
  process.exit(1)
}
let contents = readFileSync(source,'utf8')
if (!contents.includes('ai-fab') || !contents.includes('ai-orb')) {
  console.error('No encuentro el botón ai-fab/ai-orb original. No modifiqué App.tsx.')
  process.exit(1)
}
const original = contents
if (!contents.includes("import './amara-robot.css'")) {
  contents = "import './amara-robot.css'\n" + contents
}
// El diseño aprobado no lleva globo de texto: el primer clic abre Orientación.
contents = contents.replace(
  "onClick={() => (aiHint ? setScreen('guide') : setAiHint(true))}",
  "onClick={() => setScreen('guide')}"
)
if (contents === original) {
  console.log('Ya estaba instalado. No se necesitó cambiar App.tsx.')
} else {
  let backup = source + '.respaldo-antes-robot'
  if (!existsSync(backup)) writeFileSync(backup, original, 'utf8')
  writeFileSync(source, contents, 'utf8')
  console.log('Robot integrado. Se hizo una copia de seguridad de App.tsx.')
}
console.log('Abre o recarga AMARA. El botón flotante debe mostrar el nuevo robot.')
