import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { gunzipSync } from 'node:zlib'
import { unpack } from '../src/pack.js'
import { makeArena, navigation } from '../src/arena.js'
import { direction, distance, angleDiff, seals, start, supplies, waves } from '../src/level.js'
import { Game, modes, monsters } from '../src/game.js'

const data = Uint8Array.from(gunzipSync(readFileSync('.generated/casco.bin.gz'))).buffer
const { map, arrays } = unpack(data)
const arena = makeArena(map)

test('el sector procede del submódulo fijado e incluye la iglesia y las calles', () => {
  const entry = execFileSync('git', ['ls-files', '-s', '--', 'ciudad'], { encoding: 'utf8' }).trim()
  assert.match(entry, /^160000 /)
  assert.equal(map.revision, entry.split(' ')[1])
  for (const name of ['Carrer Sant Tomàs', 'Carrer el Trinquet', 'Carrer Bayer', 'Plaça de la Constitució']) {
    assert.ok(
      map.streets.some((s) => s.name === name),
      name
    )
  }
  assert.ok(map.buildings.length > 100)
  assert.equal(arena.streetName(start), 'Carrer de Mossén Oliver')
  assert.deepEqual(
    seals.map((p) => arena.streetName(p)),
    ['Carrer Sant Tomàs', 'Carrer el Trinquet', 'Plaça de la Constitució']
  )
  assert.ok(arrays['church.position'].length > 900)
  assert.ok(arrays.detail.length > 0)
  assert.equal(arrays.detail.length % map.stride, 0)
  for (const [name, arr] of Object.entries(arrays)) assert.ok(arr.every(Number.isFinite), name)
  assert.throws(() => unpack(data.slice(0, data.byteLength - 4)))
})

test('las tres brechas, todos los enemigos y las provisiones son accesibles', () => {
  const nav = navigation(arena, 0.48)
  nav.aim(start)
  function check(p, r) {
    const name = JSON.stringify(p)
    assert.equal(arena.blocked(p.x, p.z, r), false, name)
    assert.ok(nav.cost(p) >= 0, name)
  }
  check(start, 0.37)
  for (const p of seals) check(p, 0.75)
  for (const [type, x, z] of waves.flat()) check({ x, z }, monsters[type].radius)
  for (const [, x, z] of supplies) check({ x, z }, 0.37)
  for (const p of seals) {
    const path = nav.path(start, p)
    assert.ok(path.length > 0)
    assert.deepEqual(path.at(-1), { x: p.x, z: p.z })
    for (const q of path) assert.equal(arena.blocked(q.x, q.z, 0.37), false)
  }
})

test('una fachada bloquea los pasos largos, la visión, los disparos y las bolas de fuego', () => {
  const game = new Game(arena)
  const p = Object.assign(game.player, { x: -960, z: -246 })
  const e = game.spawn(0, -921, -246)
  const actor = { ...p }
  assert.equal(arena.visible(p, e), false)
  const wall = arena.ray(p.x, p.z, 1, 0, 45)
  assert.ok(wall > 4 && wall < 6)
  arena.move(actor, 39, 0)
  assert.ok(actor.x > p.x + 4 && actor.x < e.x)
  // Al avanzar contra la iglesia se desliza por su fachada oblicua.
  assert.ok(actor.z < p.z)
  assert.ok(arena.ray(actor.x, actor.z, 1, 0, 45) < 0.5)
  assert.equal(arena.blocked(actor.x, actor.z, 0.369), false)
  game.enemies = [e]
  game.orbs.push({ x: p.x + 4, z: p.z, dx: 10, dz: 0, damage: 20, radius: 0.2, life: 5 })
  game.advance(0.24, { fire: true })
  assert.equal(game.hits, 0)
  assert.equal(game.orbs.length, 0)
  assert.equal(p.health, 100)
  assert.equal(e.hp, monsters[0].hp)
})

test('se puede mirar alrededor antes de combatir y el primer disparo responde al instante', () => {
  const game = new Game(arena)
  for (let i = 0; i < 80; i++) game.advance(0.25)
  assert.equal(game.elapsed, 0)
  assert.equal(game.player.health, 100)
  assert.ok(game.enemies.every((e) => !e.awake))
  game.advance(0.016, { fire: true })
  assert.equal(game.kills, 1)
  assert.equal(game.player.shells, 19)
  game.advance(0.2, { fire: true })
  assert.equal(game.shots, 1)
  game.advance(0.1, { forward: 1 })
  assert.ok(game.player.x > start.x)
})

test('girar con las flechas y preparar la pistola no activa la oleada', () => {
  const game = new Game(arena)
  game.equip(1)
  game.advance(0.25, { turn: 1 })
  assert.ok(game.player.yaw > start.yaw)
  assert.equal(game.player.switching, 0)
  assert.equal(game.player.cool, 0)
  game.advance(0.25, { turn: -1 })
  assert.ok(Math.abs(game.player.yaw - start.yaw) < 1e-6)
  assert.equal(game.elapsed, 0)
  assert.equal(game.ready, true)
  assert.ok(game.enemies.every((e) => !e.awake))
  game.advance(1 / 60, { fire: true })
  assert.equal(game.shots, 1)
  assert.equal(game.hits, 1)
  assert.equal(game.player.shells, 20)
})

test('la pistola sirve de reserva y recoger cartuchos permite volver a la escopeta', () => {
  const g = new Game(arena)
  const p = g.player
  p.shells = 0
  g.advance(0.03, { fire: true })
  assert.equal(p.weapon, 1)
  g.advance(0.25, { fire: true })
  assert.equal(g.shots, 1)
  assert.equal(p.shells, 0)
  g.equip(0)
  assert.equal(p.weapon, 1)
  g.pickups = [
    { type: 1, x: p.x, z: p.z },
    { type: 0, x: p.x, z: p.z },
  ]
  g.collect()
  assert.equal(p.shells, 8)
  assert.equal(g.pickups.length, 1)
  g.equip(0)
  assert.equal(p.weapon, 0)
  g.damage(14, g.enemies[0])
  const hp = p.health
  assert.ok(hp < 100 && p.armor < 25)
  g.damage(14, g.enemies[0])
  assert.equal(p.health, hp)
  g.collect()
  assert.equal(p.health, 100)
  assert.equal(g.pickups.length, 0)
})

test('el núcleo es invulnerable hasta que cae el último guardián', () => {
  const g = new Game(arena)
  g.player.yaw = direction(g.player, g.rift)
  assert.ok(!g.targets(true).some((t) => t.e === g.rift))
  for (const e of g.enemies.slice()) {
    e.hp = 0
    g.destroy(e)
  }
  assert.ok(g.rift.open)
  assert.ok(g.targets(true).some((t) => t.e === g.rift))
  g.shoot(true)
  assert.equal(g.stage, 1)
  assert.equal(g.rift.open, false)
  assert.equal(g.enemies.length, waves[1].length)
})

test('el jugador puede perder y reiniciar sin conservar daño, bajas ni cronómetro', () => {
  const g = new Game(arena)
  g.advance(0.05, { fire: true })
  for (let i = 0; i < 200 && g.state === 'play'; i++) g.advance(0.2)
  assert.equal(g.state, 'lost')
  assert.equal(g.player.health, 0)
  const elapsed = g.elapsed
  g.advance(0.1, { forward: 1 })
  assert.equal(g.elapsed, elapsed)
  g.reset()
  assert.equal(g.state, 'play')
  assert.equal(g.kills, 0)
  assert.equal(g.elapsed, 0)
  assert.equal(g.player.health, 100)
  assert.equal(g.ready, true)
})

// El piloto sólo mueve la vista y pulsa los controles. Nunca teletransporta
// al jugador, altera el daño ni adelanta una oleada.
for (const [mode, { name }] of modes.entries())
  test('partida completa en ' + name, () => {
    const events = []
    const game = new Game(arena, mode, (event) => events.push(event))
    const p = game.player
    for (let i = 0; i < 60 * 160 && game.state === 'play'; i++) {
      const targets = game.enemies.filter((e) => arena.visible(p, e)).sort((u, v) => distance(u, p) - distance(v, p))
      const e = targets[0] ?? (game.rift?.open && arena.visible(game.rift, p) ? game.rift : null)
      const dest = game.path[2] || game.target
      const yaw = direction(p, e ?? dest),
        d = e ? distance(p, e) : 100
      const steer = direction(p, dest)
      const off = angleDiff(yaw - p.yaw)
      p.yaw += Math.sign(off) * Math.min(0.115, Math.abs(off))
      const walk = !e || d > 10 ? 1 : 0
      game.advance(1 / 60, {
        forward: walk * Math.cos(steer - p.yaw),
        right: walk * Math.sin(steer - p.yaw) + (e && d < 10 ? Math.sin(i / 23) * 0.75 : 0),
        fire: Math.abs(off) < 0.04 && !!e && d < 25,
      })
      assert.equal(arena.blocked(p.x, p.z, p.radius - 0.002), false)
    }
    assert.equal(game.state, 'won')
    assert.equal(events.filter((x) => x === 'sealed').length, 3)
    assert.equal(events.filter((x) => x === 'opened').length, 3)
    assert.equal(events.filter((x) => x === 'rage').length, 1)
    assert.equal(events.at(-1), 'won')
    assert.ok(game.boss.hp <= 0)
    assert.equal(game.enemies.length, 0)
    assert.equal(game.orbs.length, 0)
    const result = [game.elapsed, game.score]
    game.advance(0.25, { fire: true, forward: 1 })
    assert.deepEqual([game.elapsed, game.score], result)
    assert.ok(game.player.health > 0)
    assert.ok(game.hits <= game.shots)
    assert.ok(game.score > 0)
  })
