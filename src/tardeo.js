import { navigation } from './arena.js'
import { angleDiff, direction, distance } from './level.js'

// El norte de la plaza da a la tapia de Bayer. La primera mirada encuadra
// la entrada del teatro, el mural y el corazón sin necesidad de girar.
export const plazaStart = { x: -923.8, z: -246.2, yaw: 0.713 }
export const plazaHeart = { x: -915.4, z: -250.7, name: 'Corazón de Benicàssim' }
export const duelStart = { x: -923.8, z: -248, yaw: 0.705 }
export const litrona = { x: -917.3, z: -255.65, name: 'Don Litrona' }

export const TRASGO = 3,
  PADRE = 4,
  LITRONA = 5
export const roundBreak = 2.45
export const drinkDuration = 1.04
export const toastDuration = 0.72
// La animación y el sonido usan el mismo reloj para los tragos consecutivos.
export const sipTime = (n) => 0.12 + n * 0.266
export const rounds = [
  {
    name: 'Salida del cole',
    entries: [
      [0, TRASGO, -918.7, -252.1],
      [0, PADRE, -921.1, -253],
      [2.4, TRASGO, -911.8, -264],
      [4.1, TRASGO, -908.1, -240.3],
      [5.4, PADRE, -908.6, -256.2],
    ],
  },
  {
    name: 'Mesa para ocho',
    entries: [
      [0, TRASGO, -926.8, -239.5],
      [0, PADRE, -910.3, -234.1],
      [0.8, TRASGO, -922.3, -234.2],
      [2.6, TRASGO, -931.1, -261.1],
      [3.7, PADRE, -923.2, -261.6],
      [5, TRASGO, -908.7, -264.7],
      [6, TRASGO, -911.1, -266.3],
      [7.6, TRASGO, -927.8, -235.4],
    ],
  },
  {
    name: 'Terraza llena',
    entries: [
      [0, TRASGO, -912.8, -262.9],
      [0, TRASGO, -907.6, -259.8],
      [0, PADRE, -917.3, -265.5],
      [1.9, TRASGO, -908.7, -233.3],
      [2.1, TRASGO, -920.7, -232.4],
      [3.2, PADRE, -926.6, -239.2],
      [4.8, TRASGO, -935, -260.1],
      [5.2, TRASGO, -931.5, -263.5],
      [6.8, PADRE, -906.7, -244.1],
      [7.7, TRASGO, -912.2, -265.7],
      [8.6, TRASGO, -907.3, -235.9],
    ],
  },
]
export const plazaSupplies = [
  [1, -925, -248.5],
  [1, -918.8, -261.4],
  [1, -911.5, -250],
  [1, -920.7, -243],
  [1, -909, -267.5],
  [1, -907.5, -240.8],
  [0, -922.6, -237.6],
  [0, -910.2, -258.5],
  [0, -926.3, -261.2],
  [2, -908.4, -249.8],
  [2, -922.3, -259.6],
]

// Cada trago interrumpe el lanzamiento y abre una ventana para disparar.
// Velocidad a pie, preparación, recuperación y velocidad de la jarra.
export const phases = [
  { speed: 2.8, windup: 0.64, delay: 1.26, launch: 9.5 },
  { speed: 4.1, windup: 0.52, delay: 1.02, launch: 11 },
  { speed: 5.6, windup: 0.42, delay: 0.76, launch: 13 },
  { speed: 7.6, windup: 0.32, delay: 0.51, launch: 15 },
]

function arrive(g, type, x, z) {
  const e = g.spawn(type, x, z)
  // Si alguien ocupa una entrada, usa otra libre de la misma oleada.
  const clear = (p) => g.enemies.every((other) => distance(p, other) > e.radius + other.radius)
  if (g.elapsed && (distance(e, g.player) < 3 || !clear(e))) {
    const exits = rounds[g.stage].entries.map(([, , x, z]) => ({ x, z }))
    const away = (p) => distance(p, g.player) > 8
    const place = exits.find((p) => away(p) && clear(p)) ?? exits.find(away)
    if (place) Object.assign(e, place)
  }
  g.enemies.push(e)
  if (g.elapsed) g.emit('arrival', e)
  g.nextGuidance = 0
}

function bossRound(g) {
  const p = g.player
  // Sale por uno de los accesos que quedan a la vista. En el duelo
  // independiente siempre aparece enfrente, a diez metros.
  const entrances = [
    litrona,
    { x: -909.4, z: -256 },
    { x: -923.8, z: -241.4 },
    { x: -919, z: -263.6 },
    { x: -909.4, z: -233.6 },
  ]
  const rank = (q) =>
    (distance(p, q) < 6 ? 6 : 0) + (g.arena.visible(p, q) ? 0 : 4) + Math.abs(angleDiff(direction(p, q) - p.yaw))
  const place = g.level === 'duelo' ? litrona : entrances.reduce((a, b) => (rank(a) <= rank(b) ? a : b))
  const boss = g.spawn(LITRONA, place.x, place.z)
  Object.assign(boss, phases[0], { drinks: 0, awake: true, cool: 1 })
  g.boss = boss
  g.enemies.push(boss)
  if (g.elapsed) g.emit('lastRound', boss)
}

function startRound(g, stage) {
  g.stage = stage
  g.intermission = 0
  g.roundTime = 0
  g.arrivals = 0
  g.nextGuidance = 0
  if (stage === rounds.length) bossRound(g)
  else {
    if (stage) g.emit('round', rounds[stage])
    tickPlaza(g, 0)
  }
}

export function startPlaza(g) {
  const duel = g.level === 'duelo'
  g.enemies = []
  if (!duel) {
    g.heart = { ...plazaHeart, hp: 100, radius: 0.82, height: 2.6, flash: 0 }
    // El destino de los trasgos es fijo. Basta un campo de distancias
    // por partida aunque se junten varias pandillas en la plaza.
    g.toHeart ??= navigation(g.arena, 0.43)
    g.toHeart.aim(g.heart)
  }
  startRound(g, duel ? rounds.length : 0)
  g.guide()
}

export function tickPlaza(g, dt) {
  const h = g.heart
  if (h) h.flash = Math.max(0, h.flash - dt)
  if (g.boss) return
  if (g.intermission > 0) {
    g.intermission -= dt
    if (g.intermission <= 0) startRound(g, g.stage + 1)
    return
  }
  g.roundTime += dt
  const queue = rounds[g.stage].entries
  while (g.arrivals < queue.length && g.roundTime >= queue[g.arrivals][0]) {
    const [, type, x, z] = queue[g.arrivals++]
    arrive(g, type, x, z)
  }
  if (!g.enemies.length && g.arrivals === queue.length) {
    g.intermission = roundBreak
    g.orbs.length = 0
    g.score += 300
    h.hp = Math.min(100, h.hp + 10)
    const p = g.player
    const ammo = Math.min(48 - p.shells, g.stage === rounds.length - 1 ? 12 : 4)
    p.shells += ammo
    if (g.outOfAmmo) g.equip(0)
    g.emit('cleared', { ammo })
    g.nextGuidance = 0
  }
}

export function strikeHeart(g, e) {
  const h = g.heart
  h.hp = Math.max(0, h.hp - Math.round(e.damage * g.difficulty.harm))
  h.flash = 0.33
  g.emit('heartbeat', h)
  if (!h.hp) {
    g.state = 'lost'
    g.emit('lost', h)
  }
}

export function drink(g, e) {
  e.charge = e.attack = 0
  e.drinking = drinkDuration
  e.cool = 0.23
  e.side *= -1
  Object.assign(e, phases[++e.drinks])
  g.emit('drink', e)
}

export function throwBeer(g, e) {
  const boss = e.type === LITRONA
  const speed = e.launch * g.difficulty.speed
  const flight = Math.max(0.18, distance(e, g.player) / speed)
  for (const offset of boss && e.drinks >= 2 ? [-0.32, 0, 0.32] : [0]) {
    const yaw = e.targetYaw + offset
    const y = e.height * 0.68
    g.orbs.push({
      x: e.x,
      z: e.z,
      y,
      dx: Math.sin(yaw) * speed,
      dz: -Math.cos(yaw) * speed,
      dy: (1.42 - y) / flight + Math.min(flight, 1.3) * 2.5,
      gravity: Math.min(5, 6.5 / flight),
      damage: e.damage,
      radius: boss ? 0.34 : 0.26,
      life: 4.4,
      beer: true,
      boss,
    })
  }
  g.emit('volley', e)
}
