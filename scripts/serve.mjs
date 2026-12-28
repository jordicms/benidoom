import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../dist/', import.meta.url)
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  png: 'image/png',
  woff2: 'font/woff2',
  mp3: 'audio/mpeg',
  txt: 'text/plain; charset=utf-8',
}
export function serve(port = 3000, host = '0.0.0.0', basePath = '/') {
  const server = createServer(async (req, res) => {
    const pathname = req.url.split('?')[0]
    const file = pathname.startsWith(basePath) ? pathname.slice(basePath.length) || 'index.html' : ''
    if (!/^[\w-]+(?:\.[\w-]+)+$/.test(file) || !['HEAD', 'GET'].includes(req.method)) {
      res.writeHead(404).end()
      return
    }
    const compress = /\bgzip\b/.test(req.headers['accept-encoding']) && /\.(html|js|css)$/.test(file)
    try {
      const body = await readFile(new URL(file + (compress ? '.gz' : ''), root))
      res.writeHead(200, {
        'Content-Type': types[file.split('.').at(-1)] || 'application/octet-stream',
        'Content-Length': body.length,
        'Cache-Control': 'no-cache',
        Vary: 'Accept-Encoding',
        'X-Content-Type-Options': 'nosniff',
        ...(compress ? { 'Content-Encoding': 'gzip' } : {}),
      })
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(404).end()
    }
  })
  return server.listen(port, host, () => console.log('BENIDOOM · http://' + host + ':' + server.address().port + basePath))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(Number(process.env.PORT ?? 3000), process.env.HOST)
