import { navigation } from './arena.js'
import { angleDiff, bossHome, clamp, direction, distance, random, seals, start, supplies, waves } from './level.js'
import {
  TRASGO,
  PADRE,
  LITRONA,
  plazaStart,
  duelStart,
  plazaSupplies,
  startPlaza,
  tickPlaza,
  strikeHeart,
  drink,
  throwBeer,
  toastDuration,
} from './tardeo.js'

export const weapons = [
  { name: 'Escopeta', cycle: 0.68, damage: 108, reach: 47, spread: 0.066 },
  { name: 'Pistola', cycle: 0.225, damage: 26, reach: 58, spread: 0 },
]
export const monsters = [
  { name: 'Cornudo', hp: 78, height: 2.55, radius: 0.48, speed: 3.55, range: 2.17, damage: 14 },
  { name: 'Fanal', hp: 58, height: 2.09, radius: 0.42, speed: 3.16, range: 21, damage: 10 },
  { name: 'El Campanero', hp: 1040, height: 4.15, radius: 0.95, speed: 2.58, range: 26, damage: 18, boss: true },
  { name: 'Trasgo', hp: 48, height: 1.77, radius: 0.44, speed: 4.18, range: 1.65, damage: 6 },
  { name: 'Padre de terraza', hp: 140, height: 2.68, radius: 0.57, speed: 2.55, range: 19, damage: 10, launch: 8.6 },
  { name: 'Don Litrona', hp: 1870, height: 3.95, radius: 0.94, range: 28, damage: 16, boss: true },
]
export const modes = [
  { name: 'Paseo', speed: 0.79, harm: 0.58, ammo: 30 },
  { name: 'Arcade', speed: 1, harm: 1, ammo: 20 },
  { name: 'Pesadilla', speed: 1.22, harm: 1.44, ammo: 14 },
]
const supplyNames = ['Botiquín', 'Cartuchos', 'Armadura']
const thresholds = [100, 48, 100]
const benefits = [32, 8, 35]
const resource = ['health', 'shells', 'armor']
const alive = (o) => o.hp > 0

function motion(p, yaw, speed) {
  return { x: p.x + Math.sin(yaw) * speed, z: p.z - Math.cos(yaw) * speed }
}
function aimAndRecover(p, dt, turn = 0) {
  p.yaw = angleDiff(p.yaw + turn * dt * 2.27)
  for (const key of ['cool', 'hurt', 'boost', 'switching', 'hit']) p[key] = Math.max(0, p[key] - dt)
  p.kick *= Math.exp(-dt * 12)
}
function separate(arena, a, b, factor) {
  const d = distance(a, b),
    r = a.radius + b.radius
  if (d >= r || d < 0.0001) return
  const dx = ((a.x - b.x) * (r - d)) / d,
    dz = ((a.z - b.z) * (r - d)) / d
  arena.move(a, dx * (1 - factor), dz * (1 - factor))
  if (factor) arena.move(b, -dx * factor, -dz * factor)
}

export class Game {
  constructor(arena, mode = 1, emit = () => {}, level = 'casco') {
    this.arena = arena
    this.level = level
    this.plaza = level !== 'casco'
    this.mode = mode
    this.difficulty = modes[mode]
    this.emit = emit
    // Los tiradores comparten rutas lo bastante anchas para Don Litrona.
    this.nav = navigation(arena, this.plaza ? monsters[LITRONA].radius : 0.55)
    this.route = navigation(arena, 0.48)
    this.reset()
  }

  reset() {
    this.rng = random(477)
    this.ready = true
    this.intro = 0
    this.player = {
      ...(this.level === 'duelo' ? duelStart : this.plaza ? plazaStart : start),
      pitch: this.level === 'plaza' ? -0.102 : 0.035,
      radius: 0.37,
      health: 100,
      armor: 25,
      shells: this.difficulty.ammo,
      weapon: 0,
      cool: 0,
      walk: 0,
      vx: 0,
      vz: 0,
      hurt: 0,
      boost: 0,
      kick: 0,
      switching: 0,
      hit: 0,
    }
    this.state = 'play'
    this.outOfAmmo = false
    this.elapsed = 0
    this.shots = 0
    this.hits = 0
    this.kills = 0
    this.score = 0
    this.orbs = []
    this.boss = this.heart = this.rift = null
    this.pickups = (this.plaza ? plazaSupplies : supplies).map(([type, x, z]) => ({ type, x, z }))
    if (this.plaza) startPlaza(this)
    else this.wave(0)
  }

  wave(stage) {
    this.stage = stage
    this.rift = stage < seals.length ? { ...seals[stage], hp: 100, radius: 1.47, height: 3.9, open: false, flash: 0 } : null
    this.enemies = waves[stage].map((entry) => this.spawn(...entry))
    this.boss = this.enemies.find((e) => e.type === 2)
    this.orbs = []
    this.nextGuidance = 0
    this.guide()
  }
  spawn(type, x, z) {
    return {
      ...monsters[type],
      maxHp: monsters[type].hp,
      type,
      x,
      z,
      time: this.rng() * 3,
      cool: 0.6 + this.rng(),
      awake: false,
      charge: 0,
      drinking: type === PADRE ? toastDuration : 0,
      flash: 0,
      attack: 0,
      stagger: 0,
      step: 0,
      detour: 0,
      targetYaw: 0,
      side: this.rng() < 0.5 ? 1 : -1,
    }
  }

  // Los movimientos largos se integran en pasos pequeños incluso si el navegador
  // tarda en dibujar un cuadro. Ningún reloj de combate depende de setTimeout.
  advance(dt, keys = {}) {
    let remaining = Math.min(dt, 0.25)
    // Deja al jugador orientarse, mirar el plano y ajustar el ratón sin recibir daño.
    if (this.ready) {
      if (!keys.forward && !keys.right && !keys.fire) {
        this.intro += remaining
        aimAndRecover(this.player, remaining, keys.turn)
        return
      }
      this.ready = false
    }
    while (remaining > 1e-7 && this.state === 'play') {
      const t = Math.min(remaining, 1 / 60)
      this.step(t, keys)
      remaining -= t
    }
  }

  step(dt, keys) {
    this.elapsed += dt
    const p = this.player
    aimAndRecover(p, dt, keys.turn)
    if (this.rift) this.rift.flash = Math.max(0, this.rift.flash - dt)
    const forward = keys.forward || 0,
      right = keys.right || 0
    const speed = (keys.run ? 9.8 : 6.65) / Math.max(1, Math.hypot(forward, right))
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw)
    const a = 1 - Math.exp(-dt * 22)
    p.vx += ((s * forward + c * right) * speed - p.vx) * a
    p.vz += ((-c * forward + s * right) * speed - p.vz) * a
    const x = p.x,
      z = p.z
    if (Math.hypot(p.vx, p.vz) > 0.02) this.arena.move(p, p.vx * dt, p.vz * dt)
    p.walk += Math.hypot(x - p.x, z - p.z) * 1.48

    if (keys.fire && p.cool === 0 && p.switching === 0) this.shoot(!!keys.assist)
    if (this.state !== 'play') return
    this.collect()
    if (this.plaza) tickPlaza(this, dt)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]
      this.updateEnemy(e, dt)
      if (this.state !== 'play') return
      if (!e.awake) continue
      separate(this.arena, e, p, 0.08)
      for (let j = 0; j < i; j++) separate(this.arena, e, this.enemies[j], 0.5)
    }
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i]
      const prev = { x: orb.x, z: orb.z }
      orb.x += orb.dx * dt
      orb.z += orb.dz * dt
      if (orb.beer) {
        orb.y += (orb.dy - orb.gravity * dt * 0.5) * dt
        orb.dy -= orb.gravity * dt
        if (orb.y < 0.13) orb.life = 0
      }
      orb.life -= dt
      const hit = distance(orb, p) < orb.radius + p.radius
      const blocked = !this.arena.visible(prev, orb)
      if (hit || orb.life <= 0 || blocked) {
        this.orbs.splice(i, 1)
        this.emit(orb.beer ? 'smash' : 'spark', orb)
        if (hit && !blocked && this.arena.visible(orb, p)) this.damage(orb.damage, orb)
      }
    }
    if (this.elapsed >= this.nextGuidance) this.guide()
  }

  collect() {
    const p = this.player
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i],
        k = item.type,
        key = resource[k]
      if (distance(p, item) > 1.18 || p[key] >= thresholds[k] || !this.arena.visible(p, item)) continue
      const value = Math.min(thresholds[k] - p[key], benefits[k])
      p[key] += value
      p.boost = 0.4
      this.pickups.splice(i, 1)
      this.emit('pickup', { text: supplyNames[k] + ' +' + value, type: k })
    }
  }

  equip(n) {
    const p = this.player
    if (this.state !== 'play' || n === p.weapon || !weapons[n]) return
    if (n === 0 && !p.shells) {
      this.emit('message', 'Sin cartuchos')
      return
    }
    p.weapon = n
    this.outOfAmmo = false
    p.switching = 0.24
    p.kick = 0
    p.cool = Math.max(p.cool, 0.19)
    this.emit('switch', n)
  }

  // Se apunta al plano vertical del enemigo. Un margen de autoapuntado
  // conserva el control horizontal con las flechas y los mandos táctiles.
  targets(assist = false) {
    const p = this.player,
      gun = weapons[p.weapon],
      list = []
    const candidates = this.rift?.open ? [...this.enemies, this.rift] : this.enemies
    for (const e of candidates) {
      const d = distance(p, e)
      if (d > gun.reach) continue
      const diff = angleDiff(direction(p, e) - p.yaw)
      const width = Math.atan2(e.radius * 1.24, d) + (assist ? 0.069 : 0.018)
      if (Math.abs(diff) > width + gun.spread) continue
      const y = e.height * 0.53 + (e.type === 1 ? 0.65 : 0)
      if (Math.abs(1.63 + Math.tan(p.pitch) * d - y) > e.height * 0.58 + 0.12 * d) continue
      if (this.arena.visible(p, e)) list.push({ e, d, diff, width })
    }
    list.sort((a, b) => a.d - b.d)
    return list
  }

  shoot(assist) {
    const p = this.player,
      gun = weapons[p.weapon]
    if (!p.weapon && !p.shells) {
      this.equip(1)
      this.outOfAmmo = true
      return
    }
    if (!p.weapon) p.shells--
    p.cool = gun.cycle
    p.kick = p.weapon ? 0.56 : 1
    this.shots++
    this.emit('fire', p.weapon)
    const list = this.targets(assist)
    const damage = new Map()
    const n = p.weapon ? 1 : 9
    for (let i = 0; i < n; i++) {
      const angle = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * gun.spread
      const hit = list.find((t) => Math.abs(t.diff - angle) <= t.width)
      if (!hit) continue
      damage.set(hit.e, (damage.get(hit.e) || 0) + gun.damage / n)
    }
    if (!damage.size) {
      const s = Math.sin(p.yaw),
        c = -Math.cos(p.yaw),
        d = this.arena.ray(p.x, p.z, s, c, gun.reach)
      if (d < gun.reach) this.emit('spark', { ...motion(p, p.yaw, d - 0.09), y: 1.62 + Math.tan(p.pitch) * d })
    } else {
      this.hits++
      p.hit = 0.153
      for (const [e, power] of damage) {
        e.hp -= power
        e.flash = 0.118
        this.emit('impact', e)
        if (e === this.rift) {
          if (e.hp <= 0) this.closeRift()
          continue
        }
        e.awake = true
        if (e.hp <= 0) {
          this.destroy(e)
          if (this.state === 'won') break
        } else if (e.type === LITRONA && e.drinks < 3 && e.hp <= (e.maxHp * (3 - e.drinks)) / 4) {
          drink(this, e)
        } else if (!e.boss && power > 30) {
          e.stagger = 0.155
          this.arena.move(e, Math.sin(p.yaw) * 0.42, -Math.cos(p.yaw) * 0.42)
        }
      }
    }
    if (!p.shells && !p.weapon && this.state === 'play') this.emit('message', 'Último cartucho')
  }

  destroy(e) {
    this.kills++
    this.score += e.boss ? 1500 : e.type === 1 || e.type === PADRE ? 150 : 100
    this.enemies = this.enemies.filter(alive)
    this.emit('kill', e)
    this.nextGuidance = 0
    if (e.boss) {
      this.state = 'won'
      for (const guard of this.enemies) this.emit('banish', guard)
      this.enemies = []
      this.orbs = []
      this.score += Math.max(0, 2000 - Math.floor(this.elapsed) * 8) + this.player.health * 5
      if (this.heart) this.score += 10 * this.heart.hp
      this.emit('won')
    } else if (this.rift && !this.enemies.length) {
      this.rift.open = true
      this.orbs = []
      this.emit('opened', this.rift)
    }
  }

  closeRift() {
    this.score += 500
    const old = this.rift
    this.wave(this.stage + 1)
    this.emit('sealed', old)
  }

  damage(amount, source) {
    const p = this.player
    if (p.hurt > 0.17 || this.state !== 'play') return
    const attack = Math.round(amount * this.difficulty.harm)
    const absorbed = Math.min(Math.ceil(attack * 0.62), p.armor)
    p.armor -= absorbed
    p.health = Math.max(0, p.health - attack + absorbed)
    p.hurt = 0.43
    p.from = direction(p, source)
    this.emit('ouch', p)
    if (!p.health) {
      this.state = 'lost'
      this.emit('lost')
    }
  }

  updateEnemy(e, dt) {
    const imp = e.type === TRASGO,
      beer = e.type === LITRONA || e.type === PADRE
    const p = imp ? this.heart : this.player,
      d = distance(e, p)
    e.time += dt
    e.flash = Math.max(0, e.flash - dt)
    if (!e.awake) {
      if (!this.plaza && (d > 32 || (d > 8 && !this.arena.visible(e, p)))) return
      e.awake = true
      this.emit('wake', e)
    }
    const boss = e.type === 2,
      melee = e.type === 0 || imp
    if (boss && !e.enraged && e.hp < monsters[2].hp / 2) {
      e.enraged = true
      for (const args of [
        [0, -974, -230],
        [1, -962, -255],
      ])
        this.enemies.push(this.spawn(...args))
      this.emit('rage', e)
    }
    if (e.drinking > 0) {
      e.drinking = Math.max(0, e.drinking - dt)
      return
    }
    e.cool -= dt
    e.attack = Math.max(0, e.attack - dt)
    if (e.stagger > 0) {
      e.stagger -= dt
      return
    }
    if (e.charge > 0) {
      e.charge -= dt
      if (e.charge <= 0) {
        e.attack = 0.22
        e.cool = e.delay ?? (melee ? 0.84 : boss ? (e.enraged ? 0.93 : 1.44) : 1.88)
        if (melee) {
          if (d < e.range + 0.46 && this.arena.visible(e, p)) {
            if (imp) strikeHeart(this, e)
            else this.damage(e.damage, e)
          }
        } else if (beer) throwBeer(this, e)
        else this.volley(e)
      }
      return
    }
    const visible = d < 38 && this.arena.visible(e, p)
    if (visible && d <= e.range && e.cool <= 0) {
      e.charge = (e.windup ?? (melee ? 0.37 : boss ? 0.67 : 0.56)) / this.difficulty.speed
      e.targetYaw = direction(e, p)
      this.emit('charge', e)
      return
    }
    if (e.attack > 0 || (melee && d < e.range * 0.89 && visible)) return
    let yaw = direction(e, p),
      speed = e.speed * this.difficulty.speed
    if (!visible || e.detour > 0) {
      e.detour = Math.max(0, e.detour - dt)
      if (!imp) this.nav.aim(p)
      const target = (imp ? this.toHeart : this.nav).steer(e)
      if (!target) return
      yaw = direction(e, target)
    } else if (!melee && d < e.range * 0.72) {
      yaw += e.side * (d < 5 ? 2.45 : 1.46)
      speed *= e.type === LITRONA ? 1 : boss ? 0.77 : 0.66
    }
    const a = e.x,
      b = e.z
    this.arena.move(e, Math.sin(yaw) * speed * dt, -Math.cos(yaw) * speed * dt)
    const moved = Math.hypot(e.x - a, e.z - b)
    e.step += moved * 3.4
    if (moved < speed * dt * 0.2 && visible) {
      if (melee || d > e.range * 0.72) e.detour = 0.66
      else e.side *= -1
    }
  }

  volley(e) {
    const boss = e.type === 2
    const offsets = !boss ? [0] : e.enraged ? [-0.46, -0.23, 0, 0.23, 0.46] : [-0.25, 0, 0.25]
    const speed = (boss ? 10.4 : 8.5) * this.difficulty.speed
    for (const angle of offsets) {
      const yaw = e.targetYaw + angle
      this.orbs.push({
        x: e.x,
        z: e.z,
        y: boss ? 1.31 : 1.45,
        dx: Math.sin(yaw) * speed,
        dz: -Math.cos(yaw) * speed,
        damage: e.damage,
        radius: boss ? 0.33 : 0.24,
        life: 4.4,
        boss,
      })
    }
    this.emit('volley', e)
  }

  guide() {
    const p = this.player
    const home = this.rift || this.boss || this.heart || bossHome
    let target = home
    if (this.heart && !this.boss && distance(p, home) < 23 && this.enemies.length) {
      // Primero el trasgo que esté a punto de golpear el corazón.
      const threat = (e) => (e.type === TRASGO ? distance(e, home) * 0.75 : distance(e, p) + 5)
      target = this.enemies.reduce((a, b) => (threat(a) < threat(b) ? a : b))
    }
    if (this.rift && !this.rift.open && distance(p, home) < 22) {
      target = this.enemies.reduce((a, b) => (distance(a, p) < distance(b, p) ? a : b))
    }
    this.target = target
    this.path = this.route.path(p, target)
    this.distance = 0
    let prev = p
    for (const point of this.path) {
      this.distance += distance(prev, point)
      prev = point
    }
    if (!this.path.length) this.distance = distance(p, target)
    // El primer giro visible guía al jugador aunque el núcleo esté a dos calles.
    this.waypoint = target
    if (!this.arena.visible(p, target)) {
      for (let i = 0; i < this.path.length; i += 3) {
        if (!this.arena.visible(p, this.path[i])) break
        this.waypoint = this.path[i]
      }
    } else this.distance = distance(p, target)
    this.nextGuidance = this.elapsed + 0.16
  }
}
