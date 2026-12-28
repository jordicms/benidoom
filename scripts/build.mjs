import { copyFile, mkdir, readFile, writeFile, stat, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { hash } from 'node:crypto'

const city = '.generated'
const stamp = city + '/revision'
const out = 'dist'
const maps = ['casco.bin.gz', 'town.webp', 'carpentry.webp', 'gallery.webp', 'skin.webp', 'shops.webp', 'mural.webp']

function revision() {
  return execFileSync('git', ['ls-files', '-s', '--', 'ciudad'], { encoding: 'utf8' }).split(' ')[1]
}

if (
  !existsSync(stamp) ||
  maps.some((f) => !existsSync(city + '/' + f)) ||
  (await stat(stamp)).mtimeMs < (await stat('scripts/sector.mjs')).mtimeMs ||
  (await readFile(stamp, 'utf8')) !== revision()
) {
  await import('./ciudad.mjs')
}
const { build } = await import('esbuild')
const { sprites } = await import('../art/index.mjs')
await mkdir(out, { recursive: true })
await sprites()
async function copy(from, name = from.split('/').pop()) {
  await copyFile(from, out + '/' + name)
}
for (const name of maps) await copy(city + '/' + name)
for (const name of await readdir('assets')) await copy('assets/' + name)
for (const [family, weight] of [
  ['barlow-condensed', 700],
  ['jersey-10', 400],
]) {
  const pkg = 'node_modules/@fontsource/' + family
  await copy(pkg + '/files/' + family + '-latin-' + weight + '-normal.woff2', family + '.woff2')
  await copy(pkg + '/LICENSE', family + '.txt')
}
await copy('node_modules/three/LICENSE', 'three.txt')
await copy('src/style.css')
// Pages conserva los archivos en caché. Los gráficos y el sector antiguos
// no son compatibles con una versión que añada filas o campos al mapa.
async function versioned(name) {
  const digest = hash('sha256', await readFile(out + '/' + name), 'hex').slice(0, 12)
  return './' + name + '?v=' + digest
}
const resources = {}
for (const name of (await readdir(out)).sort()) {
  if (/\.(png|webp|mp3|bin\.gz)$/.test(name)) resources[name] = await versioned(name)
}
await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  define: { BENIDOOM_ASSETS: JSON.stringify(resources) },
  format: 'esm',
  target: 'es2022',
  minify: true,
  outfile: out + '/game.js',
  legalComments: 'inline',
  logLevel: 'info',
})
let html = await readFile('index.html', 'utf8')
for (const name of ['game.js', 'style.css', 'title.png', 'icon.png']) {
  html = html.replaceAll('./' + name, await versioned(name))
}
await writeFile(out + '/index.html', html)
for (const file of ['index.html', 'game.js', 'style.css']) {
  await writeFile(out + '/' + file + '.gz', gzipSync(await readFile(out + '/' + file)))
}
