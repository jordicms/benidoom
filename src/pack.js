import { asset } from './files.js'
export function unpack(buffer) {
  const header = new DataView(buffer).getUint32(0, true)
  const map = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, header)))
  const arrays = {}
  let offset = header + 4
  for (const [name, n] of map.layout) {
    arrays[name] = new Float32Array(buffer, offset, n)
    offset += 4 * n
  }
  if (offset !== buffer.byteLength) throw Error('Sector incompleto')
  return { map, arrays }
}

export async function loadSector() {
  const file = await fetch(asset('casco.bin.gz'))
  if (!file.ok) throw Error('No se pudo abrir la ciudad')
  const bytes = await file.arrayBuffer()
  // Algunos servidores de estáticos ya aplican Content-Encoding al ver el .gz.
  if (new DataView(bytes).getUint16(0) !== 0x1f8b) return unpack(bytes)
  return unpack(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
