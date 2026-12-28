import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { loadImage } from '@napi-rs/canvas'
import { unpack } from '../src/pack.js'
import { makeArena, navigation } from '../src/arena.js'
import { Game, modes, monsters } from '../src/game.js'
import { angleDiff, clamp, direction, distance } from '../src/level.js'
import {
  TRASGO,
  PADRE,
  LITRONA,
  plazaHeart,
  plazaStart,
  duelStart,
  plazaSupplies,
  rounds,
  litrona,
  drink,
} from '../src/tardeo.js'

const { map } = unpack(Uint8Array.from(gunzipSync(readFileSync('.generated/casco.bin.gz'))).buffer)
const arena = makeArena(map)
const play = (level = 'plaza', mode = 1, onEvent) => new Game(arena, mode, onEvent, level)

test('el mural de Bayer se ve desde la plaza y coincide con su pared en todo el frente', async () => {
  const m = map.mural
  const image = await loadImage('.generated/mural.webp')
  assert.equal(image.width, 2048)
  assert.equal(image.height, Math.round((image.width * m.h) / m.w))
  assert.ok(m.w > 23 && m.h > 2 && map.furniture.length > 0)
  assert.ok(map.signs.some(([name]) => name.includes('MARE NOSTRUM')))
  assert.ok(arena.visible(plazaStart, { x: m.x - 0.65, z: m.z + 8 }))
  for (const offset of [-10, -5, 0, 5, 10]) {
    const x = m.x + offset * Math.cos(m.angle) + 2 * Math.sin(m.angle)
    const z = m.z - offset * Math.sin(m.angle) + 2 * Math.cos(m.angle)
    assert.equal(arena.blocked(x, z), false)
    const d = arena.ray(x, z, -Math.sin(m.angle), -Math.cos(m.angle), 4)
    assert.ok(Math.abs(d - 2) < 0.04)
  }
})

test('los accesos a la plaza, todos los suministros y los dos puntos de salida son transitables', () => {
  const nav = navigation(arena, 0.43)
  nav.aim(plazaHeart)
  for (const [x, z, r] of [
    ...[plazaStart, duelStart, plazaHeart, litrona].map(({ x, z }) => [x, z, 0.94]),
    ...rounds.flatMap(({ entries }) => entries.map(([, id, x, z]) => [x, z, monsters[id].radius])),
    ...plazaSupplies.map(([, x, z]) => [x, z, 0.37]),
  ]) {
    assert.equal(arena.blocked(x, z, r), false, [x, z].join())
    assert.ok(nav.cost({ x, z }) >= 0)
  }
  for (const p of [plazaStart, plazaHeart, duelStart]) assert.equal(arena.streetName(p), 'Plaça de la Constitució')
})

test('el primer trasgo está a tiro, la historia espera y las llegadas son escalonadas', () => {
  const g = play()
  const h = g.heart
  for (let i = 0; i < 80; i++) g.advance(0.25)
  assert.equal(h.hp, 100)
  assert.equal(g.elapsed, 0)
  assert.deepEqual(
    g.enemies.map((e) => e.type),
    [TRASGO, PADRE]
  )
  assert.equal(g.targets()[0].e.type, TRASGO)
  assert.ok(!g.targets().some((t) => t.e === h))
  g.advance(0.02, { fire: true })
  assert.equal(g.kills, 1)
  assert.equal(g.enemies.length, 1)
  for (let i = 0; i < 10; i++) g.advance(0.25)
  assert.equal(g.enemies.length, 2)
  assert.equal(g.stage, 0)
  assert.equal(h.hp, 100)
})

test('si esperas en un acceso, el siguiente trasgo llega por otro lado', () => {
  const arrivals = []
  const g = play('plaza', 1, (ev, e) => {
    if (ev === 'arrival') arrivals.push({ ...e })
  })
  const [wait, , x, z] = rounds[0].entries[2]
  Object.assign(g.player, { x, z })
  g.ready = false
  while (g.elapsed < wait + 0.1) g.advance(0.1)
  assert.equal(arrivals.length, 1)
  assert.ok(distance(arrivals[0], g.player) > 8)
  assert.ok(!arena.blocked(arrivals[0].x, arrivals[0].z, arrivals[0].radius))
})

test('si se desatiende la plaza, los trasgos pueden romper el corazón con el jugador vivo', () => {
  const g = play()
  g.advance(1 / 60, { right: 1 })
  for (let i = 0; i < 160 && g.state === 'play'; i++) g.advance(0.25)
  assert.equal(g.state, 'lost')
  assert.equal(g.heart.hp, 0)
  assert.ok(g.player.health > 0)
  const t = g.elapsed
  g.advance(0.25, { fire: true })
  assert.equal(g.elapsed, t)
  g.reset()
  assert.equal(g.heart.hp, 100)
  assert.equal(g.ready, true)
  assert.equal(g.stage, 0)
  assert.equal(g.arrivals, 2)
  assert.equal(g.boss, null)
})

test('las jarras describen un arco, se pueden esquivar y se rompen al chocar', () => {
  const events = []
  const g = play('duelo', 1, (ev, e) => {
    if (ev === 'smash') events.push(e)
  })
  const p = g.player
  g.advance(1 / 60, { fire: true })
  for (let i = 0; i < 200 && !g.orbs.length; i++) g.advance(1 / 60)
  assert.equal(g.orbs.length, 1)
  const o = g.orbs[0]
  assert.ok(o.beer && o.boss)
  const dy = o.dy
  for (let i = 0; i < 160; i++) g.advance(1 / 60, { right: i < 49 ? 1 : 0, run: true })
  assert.ok(o.dy < dy && events.includes(o))
  assert.equal(p.health, 100)
})

test('Don Litrona rodea el mobiliario y alcanza una posición de tiro si te alejas de la plaza', () => {
  const g = play('duelo')
  for (const [x, z] of [
    [-943, -272],
    [-928.7, -327.4],
  ]) {
    g.reset()
    Object.assign(g.player, { x, z })
    g.ready = false
    while (!g.orbs.length && g.elapsed < 45) g.advance(0.1)
    assert.ok(g.orbs.length > 0)
    assert.ok(arena.visible(g.boss, g.player))
    assert.ok(!arena.blocked(g.boss.x, g.boss.z, g.boss.radius - 0.002))
  }
})

test('al 75 %, 50 % y 25 % de vida interrumpe el tiro para beber, sin dejar de recibir daño', () => {
  const toasts = []
  const g = play('duelo', 1, (n, o) => {
    if (n === 'drink') toasts.push(o.drinks)
  })
  const b = g.boss
  g.player.weapon = 1
  assert.equal(g.heart, null)
  assert.equal(g.enemies.length, 1)
  assert.equal(b.type, LITRONA)
  for (let i = 1; i <= 3; i++) {
    b.hp = Math.floor((b.maxHp * (4 - i)) / 4) + 27
    b.charge = 0.5
    g.advance(1 / 60, { fire: true })
    g.advance(0.225)
    assert.equal(b.drinks, i - 1)
    g.advance(0.1, { fire: true })
    assert.equal(b.drinks, i)
    assert.ok(b.drinking > 0)
    assert.equal(b.charge, 0)
    const hp = b.hp
    const x = b.x,
      z = b.z
    g.advance(0.25, { fire: true })
    assert.ok(b.hp < hp && b.drinking > 0)
    assert.equal(g.orbs.length, 0)
    assert.deepEqual([b.x, b.z], [x, z])
    while (b.drinking > 0) g.advance(1 / 60)
  }
  assert.deepEqual(toasts, [1, 2, 3])
  g.reset()
  assert.equal(g.boss.hp, monsters[LITRONA].hp)
  assert.equal(g.boss.drinks, 0)
  assert.equal(g.boss.drinking, 0)
})

test('cada trago acelera los pasos, reduce el intervalo real entre tiros y acelera las jarras', () => {
  let speed = 0,
    interval = Infinity,
    projectile = 0
  for (let i = 0; i <= 3; i++) {
    const shots = []
    const g = play('duelo', 1, (ev) => {
      if (ev === 'volley') shots.push(g.elapsed)
    })
    const b = g.boss
    g.ready = false
    for (let n = 0; n < i; n++) drink(g, b)
    while (b.drinking > 0) g.advance(1 / 60)
    const before = { ...b }
    g.advance(0.1)
    const walking = distance(b, before) / 0.1
    assert.ok(walking > speed)
    speed = walking
    while (!shots.length && g.elapsed < 5) g.advance(1 / 60)
    assert.equal(g.orbs.length, i >= 2 ? 3 : 1)
    const flying = Math.hypot(g.orbs[0].dx, g.orbs[0].dz)
    assert.ok(flying > projectile)
    projectile = flying
    while (shots.length < 2 && g.elapsed < 9) g.advance(1 / 60)
    assert.ok(shots[1] - shots[0] < interval)
    interval = shots[1] - shots[0]
  }
})

// La partida completa no salta rondas ni toca el daño. Se mueve la vista
// como con el ratón, se esquivan tiros lateralmente y se mantiene el gatillo.
for (const [mode, { name }] of modes.entries())
  test('viernes completo en ' + name, () => {
    const events = []
    const g = play('plaza', mode, (event) => events.push(event))
    const p = g.player
    for (let i = 0; i < 60 * 90 && g.state === 'play'; i++) {
      const score = (e) =>
        (e.type === TRASGO ? distance(g.heart, e) * 0.6 : distance(p, e) + 2) +
        Math.abs(angleDiff(direction(p, e) - p.yaw)) * 6
      const enemy = g.enemies.filter((e) => arena.visible(p, e)).sort((a, b) => score(a) - score(b))[0]
      const dest = g.path[2] || g.target
      const d = enemy ? distance(p, enemy) : 100
      const off = angleDiff(direction(p, enemy ?? dest) - p.yaw)
      p.yaw += clamp(off * 0.34, -0.08, 0.08)
      const pitch = enemy ? Math.atan2(enemy.height * 0.58 - 1.63, d) : 0
      p.pitch += clamp((pitch - p.pitch) * 0.18, -0.012, 0.012)
      const steer = direction(p, dest)
      const forward = (enemy && d > 14) || (!enemy && !g.intermission) ? 1 : 0
      g.advance(1 / 60, {
        forward: forward * Math.cos(steer - p.yaw),
        right: forward * Math.sin(steer - p.yaw) + (enemy ? Math.sin(i / 23 + 0.4) * 0.65 : 0),
        fire: !!enemy && d < 25 && Math.abs(off) < 0.045,
      })
      assert.equal(arena.blocked(p.x, p.z, p.radius - 0.002), false)
    }
    assert.equal(g.state, 'won')
    assert.ok(p.health > 0 && g.heart.hp > 0)
    assert.equal(g.kills, 25)
    assert.equal(events.filter((x) => x === 'cleared').length, 3)
    assert.equal(events.filter((x) => x === 'drink').length, 3)
    assert.equal(events.filter((x) => x === 'lastRound').length, 1)
    assert.equal(events.at(-1), 'won')
    assert.equal(g.orbs.length, 0)
    assert.equal(g.enemies.length, 0)
  })
