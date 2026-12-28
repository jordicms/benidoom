// Construye un único archivo que también funciona bajo file:// sin servidor.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'

const load = (name) => readFile('dist/' + name, 'utf8')
const types = {
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.gz': 'application/octet-stream',
}
const url = async (name) => 'data:' + types[extname(name)] + ';base64,' + (await readFile('dist/' + name)).toString('base64')
const safe = (s) => s.replace(/<\/script/gi, '<\\/script')
let html = (await load('index.html')).replace(/\?v=[0-9a-f]{12}(?=")/g, ''),
  css = await load('style.css')
let media = ''
const licenses = {}
for (const name of (await readdir('dist')).sort()) {
  const ext = extname(name)
  if (ext === '.txt') licenses[name] = await load(name)
  if (!types[ext] || (ext === '.gz' && name !== 'casco.bin.gz')) continue
  const uri = await url(name)
  if (ext === '.woff2') css = css.replaceAll('./' + name, () => uri)
  else if (html.includes('./' + name)) html = html.replaceAll('./' + name, () => uri)
  else media += '<script id="asset-' + name + '" type="application/octet-stream">' + uri + '</script>\n'
}
const script = `
  const texts=${safe(JSON.stringify(licenses))}
  for(const a of document.querySelectorAll('#credits a[href$=".txt"]')){
    const name=a.getAttribute('href').slice(2)
    a.href=URL.createObjectURL(new Blob([texts[name]],{type:'text/plain;charset=utf-8'}))
  }
`
const game = await load('game.js')
html = html
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>' + css + '</style>')
  .replace(
    '<script type="module" src="./game.js"></script>',
    () => media + '<script>' + script + '</script>\n<script type="module">' + safe(game) + '</script>'
  )
await writeFile('Benidoom.html', html)
console.log('Benidoom.html · ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB')
