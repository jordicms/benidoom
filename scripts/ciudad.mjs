import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
if (!existsSync('ciudad/data/benicassim.json')) {
  execFileSync('git', ['submodule', 'update', '--init', '--depth', '1', 'ciudad'], { stdio: 'inherit' })
}
const rev = git('-C', 'ciudad', 'rev-parse', 'HEAD')
const pin = git('ls-files', '-s', '--', 'ciudad').split(' ')[1]
if (!pin || rev !== pin) {
  throw Error(
    'La revisión de ciudad difiere del submódulo. Revisa git status y ejecuta git submodule update --init --depth 1 ciudad.'
  )
}

// El primer npm run ciudad funciona también en un clon sin node_modules.
const require = createRequire(import.meta.url)
try {
  for (const dep of [
    'three',
    '@napi-rs/canvas',
    'esbuild',
    '@fontsource/jersey-10/latin.css',
    '@fontsource/barlow-condensed/latin-700.css',
    'playwright-core',
  ])
    require.resolve(dep)
} catch {
  const npm = process.env.npm_execpath
  const args = ['ci', '--include=dev']
  if (npm) execFileSync(process.execPath, [npm, ...args], { stdio: 'inherit' })
  else execFileSync('npm', args, { stdio: 'inherit' })
}

console.log('Extrayendo el casco urbano de Brisa · ' + rev.slice(0, 8))
const { extract } = await import('./sector.mjs')
await extract(rev)
