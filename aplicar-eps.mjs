// AMARA · Instalación sin sobrescribir tus cambios personales de Auth.tsx.
// Ejecutar desde la raíz de tu proyecto: node aplicar-eps.mjs
import fs from 'node:fs'
import path from 'node:path'

const file = path.join(process.cwd(), 'src', 'Auth.tsx')
if (!fs.existsSync(file)) {
  console.error('No encontré src/Auth.tsx. Ejecuta este script dentro de tu carpeta mockup.')
  process.exitCode = 1
} else {
  const original = fs.readFileSync(file, 'utf8')
  const source = original.replace(/\r\n/g, '\n')
  if (source.includes("from './EPSSelector'")) {
    console.log('EPSSelector ya estaba integrado; no se hicieron cambios.')
  } else {
    const selectBlock = /<Field\s+id=["']reg-eps["'][\s\S]*?<\/Field>/
    if (!selectBlock.test(source)) {
      console.error('No encontré el campo EPS original. No modifiqué Auth.tsx; revisa las instrucciones de LEEME.md.')
      process.exitCode = 1
    } else {
      let updated = source.replace(selectBlock, '<EPSSelector id="reg-eps" value={form.eps} onChange={(value) => set(\'eps\', value)} error={errors.eps} />')
      // Inserta el import antes de los demás imports. No modifica ningún otro campo o texto.
      updated = "import EPSSelector from './EPSSelector'\n" + updated
      fs.writeFileSync(file + '.respaldo-eps', original, 'utf8')
      fs.writeFileSync(file, updated, 'utf8')
      console.log('¡Selector EPS integrado en src/Auth.tsx!')
      console.log('Respaldo creado: src/Auth.tsx.respaldo-eps')
    }
  }
}
