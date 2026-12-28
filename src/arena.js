import { limits, streetObjects, rectangle, clamp } from './level.js'

function inside(x, z, points) {
  let yes = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i],
      [c, d] = points[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes
  }
  return yes
}

const step = 5
const col = (x) => Math.floor((x - limits.left) / step)
const row = (z) => Math.floor((z - limits.top) / step)
const id = (i, j) => i + 256 * j
const empty = []

// Cada sólido pertenece a todas las celdas que corta su caja. La línea de visión,
// los impactos y el deslizamiento usan los mismos contornos que el plano.
export function makeArena(map) {
  const cells = new Map(),
    objects = streetObjects(map)
  const walls = []
  const edges = []
  function add(points, high = true) {
    const xs = points.map((p) => p[0]),
      zs = points.map((p) => p[1])
    const x0 = Math.min(...xs),
      z0 = Math.min(...zs),
      x1 = Math.max(...xs),
      z1 = Math.max(...zs)
    if (x1 < limits.left || x0 > limits.right || z1 < limits.top || z0 > limits.bottom) return
    const segments = []
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i],
        [a, b] = points[(i + 1) % points.length]
      const dx = a - x,
        dz = b - z,
        l = dx * dx + dz * dz
      if (!l) continue
      const seg = { x, z, dx, dz, l }
      segments.push(seg)
      if (high) edges.push(seg)
    }
    const poly = { points, segments }
    walls.push(poly)
    for (let i = col(x0 - 1.6); i <= col(x1 + 1.6); i++)
      for (let j = row(z0 - 1.6); j <= row(z1 + 1.6); j++) {
        const k = id(i, j)
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(poly)
      }
  }
  for (const p of map.buildings) {
    // El volumen catastral de la iglesia tiene una muesca que no existe en el modelo.
    if (p[0][0] === -947.4 && p[0][1] === -257.6) {
      add(rectangle({ x: -941.32, z: -247.08, angle: -Math.PI / 2 - 0.25, w: 16.5, d: 25.85 }))
    } else add(p)
  }
  for (const p of objects) if (p.solid) add(rectangle(p), p.type === 'gate' || p.type === 'tree' || p.type === 'palm')
  for (const points of map.furniture) add(points, false)
  // La tapia pintada asoma unos centímetros sobre la línea catastral.
  add(rectangle({ ...map.mural, d: 0.035 }))
  const near = (x, z) => cells.get(id(col(x), row(z))) || empty

  function blocked(x, z, r = 0.37) {
    if (x < limits.left + r || x > limits.right - r || z < limits.top + r || z > limits.bottom - r) return true
    for (const poly of near(x, z)) {
      if (inside(x, z, poly.points)) return true
      for (const s of poly.segments) {
        const u = x - s.x,
          v = z - s.z,
          t = clamp((u * s.dx + v * s.dz) / s.l, 0, 1)
        if ((u - t * s.dx) ** 2 + (v - t * s.dz) ** 2 < r * r) return true
      }
    }
    return false
  }
  // Avances cortos impiden saltar un tabique al caer la frecuencia de dibujo.
  function move(actor, dx, dz) {
    const r = actor.radius,
      steps = Math.ceil(Math.hypot(dx, dz) / (r * 0.6))
    for (let n = 0; n < steps; n++) {
      let x = clamp(actor.x + dx / steps, limits.left + r, limits.right - r)
      let z = clamp(actor.z + dz / steps, limits.top + r, limits.bottom - r)
      for (let j = 0; j < 3; j++) {
        let corrected = false
        for (const wall of near(x, z))
          for (const s of wall.segments) {
            const u = x - s.x,
              v = z - s.z,
              t = clamp((u * s.dx + v * s.dz) / s.l, 0, 1)
            const a = u - t * s.dx,
              b = v - t * s.dz,
              d2 = a * a + b * b
            if (d2 >= r * r || d2 < 1e-14) continue
            const k = (r + 0.0001) / Math.sqrt(d2) - 1
            x += a * k
            z += b * k
            corrected = true
          }
        if (!corrected) break
      }
      if (!blocked(x, z, r - 0.001)) {
        actor.x = x
        actor.z = z
      }
    }
  }
  // Intersección rayo-segmento en el plano horizontal. dx,dz son unitarios.
  function ray(x, z, dx, dz, reach = 85) {
    let stop = reach
    for (const s of edges) {
      const a = s.x - x,
        b = s.z - z
      if (
        (dx > 0 ? a > stop && a + s.dx > stop : a < -stop && a + s.dx < -stop) ||
        (dz > 0 ? b > stop && b + s.dz > stop : b < -stop && b + s.dz < -stop)
      )
        continue
      const det = dx * s.dz - dz * s.dx
      if (Math.abs(det) < 1e-8) continue
      const t = (a * s.dz - b * s.dx) / det
      if (t < 0 || t >= stop) continue
      const v = (a * dz - b * dx) / det
      if (v >= 0 && v <= 1) stop = t
    }
    return stop
  }
  function visible(a, b) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      d = Math.hypot(dx, dz)
    return d < 0.01 || ray(a.x, a.z, dx / d, dz / d, d) >= d
  }
  // Los tramos son los de la cartografía original. La plaza abarca una
  // superficie, así que tiene prioridad sobre la calle más cercana.
  function streetName(p) {
    let name = 'Casco urbano',
      nearest = Infinity
    for (const street of map.streets) {
      const points = street.points
      if (!street.name) continue
      if (
        points.length > 3 &&
        street.name.startsWith('Plaça') &&
        points[0][0] === points.at(-1)[0] &&
        points[0][1] === points.at(-1)[1] &&
        inside(p.x, p.z, points)
      )
        return street.name
      for (let i = 1; i < points.length; i++) {
        const [x, z] = points[i - 1],
          [u, v] = points[i]
        const dx = u - x,
          dz = v - z,
          d2 = dx * dx + dz * dz
        if (!d2) continue
        const t = clamp(((p.x - x) * dx + (p.z - z) * dz) / d2, 0, 1)
        const r = (x + t * dx - p.x) ** 2 + (z + t * dz - p.z) ** 2
        if (r < nearest) {
          nearest = r
          name = street.name
        }
      }
    }
    return name
  }
  return { map, objects, walls, blocked, move, ray, visible, streetName }
}

// Campo de distancias compartido. Se recalcula una vez por celda de destino,
// incluso si hay toda una horda persiguiendo al jugador.
export function navigation(arena, radius = 0.55) {
  const unit = 0.75,
    w = Math.ceil((limits.right - limits.left) / unit),
    h = Math.ceil((limits.bottom - limits.top) / unit)
  const size = w * h,
    free = new Uint8Array(size),
    distances = new Int32Array(size),
    queue = new Int32Array(size)
  const at = (x, z) => Math.floor((x - limits.left) / unit) + Math.floor((z - limits.top) / unit) * w
  const x = (i) => limits.left + ((i % w) + 0.5) * unit
  const z = (i) => limits.top + (Math.floor(i / w) + 0.5) * unit
  for (let i = 0; i < size; i++) free[i] = +!arena.blocked(x(i), z(i), radius)
  const four = [1, -1, w, -w]
  const around = [...four, w + 1, w - 1, -w + 1, -w - 1]
  function cell(p) {
    const k = at(p.x, p.z)
    if (free[k]) return k
    for (const i of around) if (free[k + i]) return k + i
    // Un jugador cabe en rincones de la plaza donde el jefe no entra.
    // Guíalo hasta la boca del callejón desde la que pueda lanzar jarras.
    if (radius > 0.55) {
      for (let r = 2; r <= 6; r++) {
        for (let j = -r; j <= r; j++) {
          for (const n of [k + j + r * w, k + j - r * w, k + j * w + r, k + j * w - r]) {
            if (free[n] && arena.visible(p, { x: x(n), z: z(n) })) return n
          }
        }
      }
    }
    return -1
  }
  let end = -1
  distances.fill(-1)
  function aim(p) {
    const dest = cell(p)
    if (dest === end) return
    distances.fill(-1)
    end = dest
    if (end < 0) return
    let read = 0,
      write = 0
    queue[write++] = end
    distances[end] = 0
    while (read < write) {
      const k = queue[read++]
      for (const offset of four) {
        const n = k + offset
        if (!free[n] || distances[n] !== -1) continue
        queue[write++] = n
        distances[n] = distances[k] + 1
      }
    }
  }
  function next(k) {
    let best = k
    for (const offset of around) {
      const i = k + offset
      if (distances[i] < 0 || distances[i] >= distances[best]) continue
      if (Math.abs(offset) !== 1 && Math.abs(offset) !== w) {
        const v = Math.sign(offset) * w
        if (!free[k + v] || !free[i - v]) continue
      }
      best = i
    }
    return best
  }
  function steer(p) {
    let i = cell(p)
    if (i < 0 || distances[i] < 0) return null
    i = next(i)
    return { x: x(i), z: z(i) }
  }
  function path(from, to) {
    aim(to)
    let k = cell(from)
    if (k < 0 || distances[k] < 0) return []
    const points = []
    while (k !== end) {
      const prev = k
      k = next(k)
      if (k === prev) return []
      points.push({ x: x(k), z: z(k) })
    }
    points.push({ x: to.x, z: to.z })
    return points
  }
  return {
    aim,
    steer,
    path,
    cost(p) {
      return distances[cell(p)] ?? -1
    },
  }
}
