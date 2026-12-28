// Adaptador de Brisa. Solo se ejecuta al preparar una revisión de la ciudad.
// El cliente recibe las mallas del casco y nunca el catálogo ni el simulador.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { createCanvas } from '@napi-rs/canvas'
import { Color } from 'three'
import { cityBlocks } from '../ciudad/src/cityBlocks.js'
import { recipe, shell, details, STRIDE } from '../ciudad/src/blocks.js'
import { suspended, openCourt } from '../ciudad/src/civic.js'
import { lineX } from '../ciudad/src/geo.js'
import { model } from '../ciudad/src/landmarks.js'
import { visits } from '../ciudad/src/visits.js'
import { litoral } from '../ciudad/src/litoral.js'
import { plaza, planters } from '../ciudad/src/town.js'
import { arbolado } from '../ciudad/src/arboladoCasco.js'
import { civicCentre } from '../ciudad/src/civicView.js'
import { bayerPlan } from '../ciudad/src/bayer.js'
import { bayerView } from '../ciudad/src/bayerView.js'
import { offset } from '../ciudad/src/ratlla.js'
import { box, ball, tube, Surface } from '../ciudad/src/art.js'
import { makeTiles } from '../ciudad/src/parcelasA/azulejos.js'
import { artwork, thumbnailColumns, thumbnailRows } from '../ciudad/src/shopStyle.js'
import { elevationArt } from '../ciudad/src/elevationArt.js'
import { townMap } from '../ciudad/src/townMap.js'
import { catalog } from '../ciudad/src/shops.js'
import { storefrontAtlas } from '../ciudad/src/windowArt.js'
import { residentialAtlas } from '../ciudad/src/residentialAtlas.js'
import { courses, skins } from '../ciudad/src/housing.js'
import { laneWidth } from '../ciudad/src/streets.js'

const base = '.generated'
const inZone = ([x, z], extra = 0) => x > -1005 - extra && x < -892 + extra && z > -344 - extra && z < -207 + extra
const level = () => 0 // La altura de las fachadas se conserva, la calzada se nivela para el combate.
const glb = async (name) => new Uint8Array(await readFile('ciudad/assets/' + name + '.glb')).buffer

function civic(map) {
  const signs = [],
    solids = [],
    glass = new Surface()
  const batch = {
    add(shape, color, x, y, z, w, h, d, yaw = 0, rx = 0, rz = 0) {
      if (inZone([x, z], 18))
        solids.push([
          shape === tube ? 'tube' : shape === ball ? 'ball' : 'box',
          new Color(color).getHex(),
          x,
          y,
          z,
          w,
          h,
          d,
          yaw,
          rx,
          rz,
        ])
    },
    block(...args) {
      this.add(box, ...args)
    },
  }
  civicCentre({
    batch,
    glass,
    height: level,
    plants: { Seto: ball },
    lights: [],
    roof: new Surface(),
    palm() {},
    square() {},
    letters(text, x, y, z, ...args) {
      if (inZone([x, z])) signs.push([text, x, y, z, ...args])
    },
  })
  // Bayer dibuja la tapia, las terrazas y los rótulos salientes en una
  // pasada separada de las fachadas. Conservamos su sistema local de ejes.
  const obstacles = []
  let mural
  bayerView({
    plan: bayerPlan(map, obstacles, []),
    height: level,
    paving: new Surface(),
    asphalt: new Surface(),
    paint: new Surface(),
    lights: [],
    plants: { Seto: ball, Flor: ball },
    glass: box,
    pine() {},
    palm() {},
    local(origin, shape, color, dx, dz, y, w, h, d, rot = 0, rx, rz) {
      if (!inZone(origin)) return
      const [x, z, angle] = offset(origin, dx, dz)
      batch.add(shape, color, x, y, z, w, h, d, angle + rot, rx, rz)
    },
    letter(text, [x, z, angle], y, w, h, rot, bg, fg) {
      if (inZone([x, z])) signs.push([text, x, y, z, angle + rot, w, h, bg, fg])
    },
    paintedWall(draw, [x, z, angle], y, w, h, pixels) {
      if (!inZone([x, z])) return
      const image = createCanvas(pixels, Math.round((pixels * h) / w))
      draw(image.getContext('2d'), pixels, image.height)
      mural = { image, frame: { x, y, z, angle, w, h } }
    },
  })
  if (!mural) throw Error('Falta el mural frente al Teatre Municipal en el sector de Bayer')
  const furniture = obstacles.filter(({ p }) => p.some((u) => inZone(u))).map(({ p }) => p)
  return { signs, solids, glass: glass.geometry(), mural, furniture }
}

// Brisa reúne todos los comercios del municipio en una segunda página de UV.
// Reasignar solo las celdas que usan estas manzanas permite duplicar su nitidez.
function localShops(uv) {
  const tiles = new Map(),
    cols = 10
  const indices = []
  for (let i = 0; i < uv.length; i += 2) {
    if (uv[i] < 1) continue
    const u = (uv[i] - 1) * thumbnailColumns
    const v = (1 - uv[i + 1]) * thumbnailRows
    const id = Math.floor(v) * thumbnailColumns + Math.floor(u)
    if (!tiles.has(id)) tiles.set(id, tiles.size)
    indices.push([i, tiles.get(id), u % 1, v % 1])
  }
  const rows = Math.ceil(tiles.size / cols)
  for (const [i, j, u, v] of indices) {
    uv[i] = 1 + ((j % cols) + u) / cols
    uv[i + 1] = 1 - (Math.floor(j / cols) + v) / rows
  }
  return () => {
    const size = 160,
      image = createCanvas(cols * 2 * size, rows * size)
    const ctx = image.getContext('2d')
    for (const [id, i] of tiles) {
      ctx.save()
      ctx.translate((i % cols) * 2 * size, Math.floor(i / cols) * size)
      ctx.scale(size / 256, size / 256)
      ctx.beginPath()
      ctx.rect(0, 0, 512, 256)
      ctx.clip()
      elevationArt(ctx, artwork[id])
      ctx.restore()
    }
    return { image }
  }
}

async function atlases(labels, gallery, mural) {
  // El mismo código de dibujo que usa Brisa, sin necesidad de arrancar un navegador.
  globalThis.document = { createElement: () => createCanvas(1, 1) }
  try {
    for (const [name, draw] of Object.entries({
      town: () => townMap(labels),
      skin: () => residentialAtlas(true),
      shops: () => storefrontAtlas(catalog, true),
      gallery,
      mural: () => mural,
      carpentry: makeTiles,
    })) {
      const { image } = draw()
      await writeFile(base + '/' + name + '.webp', image.toBuffer('image/webp', name === 'town' ? 73 : 87))
    }
  } finally {
    delete globalThis.document
  }
}

export async function extract(revision) {
  await mkdir(base, { recursive: true })
  const map = JSON.parse(await readFile('ciudad/data/benicassim.json', 'utf8'))
  // Los índices de caras y locales usan el orden catastral completo. Recortar DESPUÉS.
  const { buildings, labels, fronts } = cityBlocks(map)
  const near = buildings.filter((b) => b.p.some((p) => inZone(p, 30)))
  const spec = recipe(near, -1080, -360, level, (z) => lineX(map.shore, z), fronts)
  const meshes = shell(spec)
  const gallery = localShops(meshes.shops.uv)
  const parts = details(spec)
  const { props } = await litoral(await glb('Litoral'))
  const [, [x, z], yaw] = visits[5]
  const church = model(5).geometry.rotateY(yaw).translate(x, 0, z)
  const { signs, solids, glass, mural, furniture } = civic(map)

  const arrays = []
  function mesh(name, attributes) {
    for (const [key, arr] of Object.entries(attributes)) {
      if (['position', 'normal', 'color', 'uv'].includes(key)) arrays.push([name + '.' + key, arr.array ?? arr])
    }
  }
  for (const [name, attrs] of Object.entries(meshes)) if (attrs) mesh(name, attrs)
  for (const [key, geo] of Object.entries({ church, glass, bench: props.Banco })) {
    mesh(key, (geo.index ? geo.toNonIndexed() : geo).attributes)
  }
  arrays.push(['detail', parts])
  const meta = {
    revision,
    plaza,
    planters,
    signs,
    solids,
    mural: mural.frame,
    furniture,
    buildings: near.filter((b) => !suspended(b) && !openCourt(b)).map((b) => b.p),
    streets: map.roads
      .filter((r) => r.p.some((p) => inZone(p, 35)) && !['steps', 'path', 'footway'].includes(r.kind))
      .map((r) => ({ name: r.name, points: r.p, width: laneWidth(r), id: r.id, kind: r.kind })),
    trees: arbolado.flatMap((t) => t.p).filter((p) => inZone(p, 6)),
    courses,
    skins: skins.length,
    stride: STRIDE,
    layout: arrays.map(([key, data]) => [key, data.length]),
  }
  // Encabezado JSON alineado a cuatro bytes, seguido de atributos Float32 consecutivos.
  const header = Buffer.from(JSON.stringify(meta))
  const first = Buffer.alloc(4 + Math.ceil(header.byteLength / 4) * 4, 32)
  first.writeUInt32LE(first.byteLength - 4)
  header.copy(first, 4)
  const pack = gzipSync(Buffer.concat([first, ...arrays.map(([, a]) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))]))
  await writeFile(base + '/casco.bin.gz', pack)
  console.log(
    near.length + ' volúmenes · ' + parts.length / STRIDE + ' detalles · ' + Math.round(pack.length / 1024) + ' KiB'
  )
  await atlases(labels, gallery, mural)
  await writeFile(base + '/revision', revision)
}
