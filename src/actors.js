import { asset } from './files.js'
import * as T from 'three'
import { clamp, distance, random } from './level.js'
import { radial } from './materials.js'
import { PADRE, TRASGO, drinkDuration, toastDuration, sipTime, roundBreak, rounds } from './tardeo.js'

function toastFrame(e) {
  const elapsed = (e.boss ? drinkDuration : toastDuration) - e.drinking
  const edge = Math.min(e.drinking, elapsed)
  if (edge < 0.08) return 0
  if (edge < 0.17) return 1
  for (let n = 0; n < (e.drinks || 1); n++) {
    const t = elapsed - sipTime(n)
    if (t >= 0.07 && t < 0.228) return 3
  }
  return 2
}

export async function loadArt() {
  const sheets = {}
  await Promise.all(
    ['enemies', 'weapons', 'face', 'pickups', 'rift', 'orbs', 'heart', 'toast'].map(async (name) => {
      const img = new Image()
      img.src = asset(name + '.png')
      await img.decode()
      sheets[name] = img
    })
  )
  return sheets
}

function sheet(img, cols, rows) {
  const tex = new T.Texture(img)
  tex.magFilter = tex.minFilter = T.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return { tex, cols, rows }
}

function pool(scene, create) {
  const items = []
  let index = 0
  function next() {
    if (index >= items.length) {
      const item = create()
      items.push(item)
      scene.add(item)
    }
    const mesh = items[index++]
    mesh.visible = true
    return mesh
  }
  next.done = () => {
    for (let i = index; i < items.length; i++) items[i].visible = false
    index = 0
  }
  return next
}

export function actors(view, art) {
  const { scene, uniforms: light } = view,
    rand = random(328)
  const enemies = sheet(art.enemies, 10, 6),
    toast = sheet(art.toast, 4, 2),
    heart = sheet(art.heart, 4, 1),
    rift = sheet(art.rift, 8, 1),
    orbs = sheet(art.orbs, 4, 3),
    pickups = sheet(art.pickups, 3, 1)
  const plane = new T.PlaneGeometry()
  const cards = pool(
    scene,
    () =>
      new T.Mesh(
        plane,
        new T.ShaderMaterial({
          uniforms: {
            tex: { value: null },
            crop: { value: new T.Vector4() },
            hit: { value: 0 },
            heat: { value: 0 },
            shade: { value: 1 },
          },
          vertexShader: `
    varying vec2 coord;
    void main() {
      coord=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
          fragmentShader: `
    uniform sampler2D tex;
    uniform vec4 crop;
    uniform float hit,heat,shade;
    varying vec2 coord;
    void main() {
      vec4 c=texture2D(tex,coord*crop.zw+crop.xy);
      if(c.a<.5)discard;
      vec3 rgb=mix(c.rgb*shade,vec3(1.,.945,.84),hit);
      rgb+=heat*vec3(.39,.141,.04);
      gl_FragColor=vec4(rgb,1.);
    }`,
        })
      )
  )
  const glow = radial(),
    halo = pool(
      scene,
      () =>
        new T.Sprite(
          new T.SpriteMaterial({
            map: glow,
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
          })
        )
    )
  const shade = pool(
    scene,
    () =>
      new T.Mesh(
        plane,
        new T.MeshBasicMaterial({
          map: glow,
          transparent: true,
          color: 0x100815,
          opacity: 0.94,
          depthWrite: false,
        })
      )
  )
  const ring = pool(scene, () => {
    const m = new T.Mesh(
      new T.RingGeometry(0.95, 1, 52),
      new T.MeshBasicMaterial({
        color: 0xff6911,
        side: T.DoubleSide,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      })
    )
    m.rotation.x = -Math.PI / 2
    return m
  })
  const sparkGeo = new T.BoxGeometry()
  const sparks = new T.InstancedMesh(sparkGeo, new T.MeshBasicMaterial(), 260)
  sparks.frustumCulled = false
  scene.add(sparks)
  const bits = [],
    waves = [],
    remains = []
  const temp = new T.Object3D()
  let yaw = 0

  function card(row, frame, source, x, y, z, w, h, flash = 0, heat = 0, color = 1, angle = 0) {
    const m = cards()
    m.position.set(x, y, z)
    m.rotation.set(0, -yaw, angle, 'YXZ')
    m.scale.set(w, h, 1)
    const u = m.material.uniforms
    u.tex.value = source.tex
    u.crop.value.set(frame / source.cols, 1 - (row + 1) / source.rows, 1 / source.cols, 1 / source.rows)
    u.hit.value = flash
    u.heat.value = heat
    u.shade.value = color
  }
  function shadow(x, z, r) {
    const m = shade()
    m.rotation.x = -Math.PI / 2
    m.position.set(x, 0.052, z)
    m.scale.set(r * 1.35, r, 1)
  }
  function shine(x, y, z, size, color, opacity) {
    const m = halo()
    m.position.set(x, y, z)
    m.scale.setScalar(size)
    m.material.color.setHex(color)
    m.material.opacity = opacity
  }
  function pulse(x, z, r, alpha = 0.86, color = 0xff4a16) {
    const m = ring()
    m.position.set(x, 0.06, z)
    m.scale.setScalar(r)
    m.material.color.setHex(color)
    m.material.opacity = alpha
  }

  function debris(p, n, colors, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2,
        v = (rand() * 4 + 1) * power
      bits.push({
        x: p.x,
        y: p.y ?? p.height * 0.55,
        z: p.z,
        dx: Math.sin(a) * v,
        dy: (rand() * 7 - 0.6) * power,
        dz: Math.cos(a) * v,
        size: (rand() ** 3 * 0.14 + 0.035) * power,
        color: new T.Color(colors[i % colors.length]),
        life: 0.27 + rand() * 0.63,
      })
    }
    if (bits.length > sparks.instanceMatrix.count) bits.splice(0, bits.length - sparks.instanceMatrix.count)
  }
  function particles(dt) {
    let i = 0
    for (const b of bits) {
      b.life -= dt
      if (b.life <= 0) continue
      b.x += b.dx * dt
      b.z += b.dz * dt
      b.y += b.dy * dt
      b.dy -= 18 * dt
      if (b.y < 0.073) {
        b.y = 0.073
        b.dy = Math.abs(b.dy) * 0.28
        b.dx *= 0.6
        b.dz *= 0.6
      }
      temp.position.set(b.x, b.y, b.z)
      temp.rotation.set(b.life * 7, b.dx * b.life, b.dz)
      temp.scale.setScalar(b.size * Math.min(1, b.life * 5))
      temp.updateMatrix()
      sparks.setMatrixAt(i, temp.matrix)
      sparks.setColorAt(i, b.color)
      bits[i++] = b
    }
    bits.length = i
    sparks.count = bits.length
    sparks.instanceMatrix.needsUpdate = true
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      w.age += dt
      if (w.age > 0.62) {
        waves.splice(i, 1)
        continue
      }
      pulse(w.x, w.z, 1 + w.age * 11, 1 - w.age * 1.6)
      shine(w.x, 1.5, w.z, 4 + 12 * w.age, 0xff621a, Math.max(0, 1.13 - 2 * w.age))
    }
  }

  const foam = [0xffc936, 0xffffdb, 0xff8a15, 0xfff3be, 0xc0e9fb]
  const confetti = [0x92e52b, 0xff4a31, 0x24ddfd, 0xffe953, 0xff88a9]
  function event(type, p) {
    if (type === 'kill' || type === 'impact') {
      const colors =
        p.type === TRASGO
          ? confetti
          : p.type >= PADRE
            ? foam
            : p.type === 1
              ? [0x27dbde, 0xd3ffef, 0x29678b]
              : [0xff9f22, 0xc22311, 0xf64c13, 0x4e1023]
      if (type === 'kill') {
        remains.push({ ...p, age: 0 })
        debris(p, 44, colors, 1.22)
      } else debris(p, 10, colors, 0.65)
    }
    if (type === 'sealed' || type === 'won') {
      if (p) {
        debris(p, 100, [0xffd563, 0xfd3f0e, 0xfff3cd], 1.66)
        waves.push({ ...p, age: 0 })
      }
    }
    if (type === 'banish') debris(p, 32, [0xffd563, 0xfd3f0e, 0xfff3cd], 1.3)
    if (type === 'smash') debris(p, 23, foam, 0.79)
    if (type === 'heartbeat') debris({ ...p, y: 2.2 }, 12, [0xff194d, 0xff9947, 0xfff1d0], 0.72)
    if (type === 'arrival') debris({ ...p, y: 0.14 }, 17, confetti, 0.77)
    if (type === 'lastRound') {
      debris({ ...p, y: 0.3 }, 80, foam, 1.58)
      waves.push({ ...p, age: 0 })
    }
    if (type === 'drink') debris({ ...p, y: 2.78 }, 21, foam, 0.69)
    if (type === 'spark') debris(p, 8, [0xff9131, 0xfff476], 0.69)
  }
  function monster(e, t, ready) {
    const { type, x, z, height: h } = e
    const fly = type === 1,
      boss = e.boss,
      beer = type >= PADRE
    const f = fly ? Math.floor(t * 7) : e.awake ? Math.floor(e.step) : 0
    const frame = e.flash > 0.03 ? 6 : e.charge > 0 ? 4 : e.attack > 0 ? 5 : f % 4
    const up = fly ? 0.5 + 0.18 * Math.sin(t * 3.1) : 0.027 * Math.sin(t * 4.6)
    const heat = e.charge > 0 ? 0.5 + 0.5 * Math.sin(35 * t) : boss && e.enraged ? 0.47 : e.drinks ? e.drinks * 0.072 : 0
    shadow(x, z, fly || type === TRASGO ? 1.56 : boss ? 3.5 : 2.17)
    if (e.drinking > 0 && !ready) {
      card(type - PADRE, toastFrame(e), toast, x, h * 0.49 + up, z, h, h, Math.min(0.35, e.flash * 5), heat)
    } else card(type, frame, enemies, x, h * 0.49 + up, z, h, h, Math.min(0.86, e.flash * 9), heat)
    if (e.charge > 0 || boss) {
      const col = beer ? 0xff9f0e : fly ? 0x37edff : 0xff4716
      pulse(x, z, e.radius * 1.72, 0.59 + heat * 0.39, col)
      shine(x, h * 0.58 + up, z, h * 1.6, col, 0.49 + heat * 0.36)
    }
  }
  function drawHeart(g, p, t) {
    const c = g.heart
    const { x, z, flash } = c
    // Deja libre la línea de tiro al pasar por debajo. Al acabar la
    // defensa, el corazón se eleva y libera la plaza para el duelo.
    const near = clamp(1 - distance(p, c) / 7, 0, 1)
    const lift = g.stage === rounds.length - 1 && g.intermission > 0 ? 1 - g.intermission / roundBreak : 0
    const alpha = 1 - lift
    const beat = (t * (c.hp < 32 ? 2 : 1.14)) % 1
    const k = Math.max(0, 1 - 7 * Math.abs(beat - 0.18), 0.55 - 5 * Math.abs(beat - 0.44))
    const y = 2.36 + Math.sin(t * 2.6) * 0.092 + near * 1.56 + 13 * lift * lift
    const w = (2.54 + k * 0.3) * (1 - 0.54 * near) * alpha
    light.rift.value.set(x, z, (1.85 + 1.6 * k) * alpha)
    shadow(x, z, 3.8 * alpha)
    pulse(x, z, 1.28, 0.87 * alpha, 0x56f7e2)
    pulse(x, z, 1.13, 0.81 * alpha, 0xffb33e)
    pulse(x, z, 0.72 + beat * 1.6, 0.78 * (1 - beat) * alpha, 0xff315f)
    shine(x, y, z, 4.2 + k * 1.5, 0xff1744, 0.74 * alpha)
    shine(x, 0.41, z, 2.4, 0xff315b, 0.87 * alpha)
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + t,
        h = (t * 0.82 + i * 0.618) % 1.67
      shine(x + 0.69 * Math.cos(a), 0.14 + h, z + 0.69 * Math.sin(a), 0.34, i % 2 ? 0xffde55 : 0x50f1e2, 0.96 * alpha)
    }
    card(0, Math.floor(t * 5) % 4, heart, x, y, z, w, (w * 88) / 112, flash * 2.4)
  }
  function render(g, p, t, dt) {
    yaw = p.yaw
    light.flash.value = g.player.kick ** 2 * 5.2
    light.fire.value.z = light.rift.value.z = 0
    const r = g.rift
    if (r) {
      const flicker = 1 + Math.sin(t * 7.6) * 0.079
      const k = r.open ? 1 : 0.64
      light.rift.value.set(r.x, r.z, k * 3.5 * flicker)
      shine(r.x, 1.95, r.z, 7.8 * flicker, 0xff4105, k)
      shadow(r.x, r.z, 4.7)
      pulse(r.x, r.z, 1.88, k)
      pulse(r.x, r.z, 1.97 + 0.1 * Math.sin(t * 4), k)
      const w = (r.height * 100) / 114
      card(
        0,
        Math.floor(t * 10) % 8,
        rift,
        r.x,
        2 + 0.057 * Math.sin(t * 2),
        r.z,
        w,
        r.height,
        r.flash * 6,
        0,
        r.open ? 1 : 0.7
      )
    }
    if (g.heart?.hp > 0 && !g.boss) drawHeart(g, p, t)
    for (const e of g.enemies) monster(e, e.time + (g.ready ? t : 0), g.ready)
    for (let i = remains.length - 1; i >= 0; i--) {
      const e = remains[i]
      e.age += dt
      const life = e.type >= TRASGO ? 5 : 12
      if (e.age > life) {
        remains.splice(i, 1)
        continue
      }
      if (distance(p, e) > 25) continue
      const frame = e.age < 0.069 ? 6 : e.age < 0.176 ? 7 : e.age < 0.27 ? 8 : 9
      const h = e.height * Math.min(1, life - e.age)
      const up = e.type === 1 ? Math.max(0, 0.5 - e.age * 1.98) : 0
      shadow(e.x, e.z, h * 0.9)
      card(e.type, frame, enemies, e.x, h * 0.484 + up, e.z, h, h, frame === 6 ? 0.84 : 0, 0, Math.max(0.51, 1 - e.age))
    }
    for (const item of g.pickups) {
      if (distance(p, item) > 39) continue
      const { x, z, type } = item
      shadow(x, z, 1.24)
      const size = g.plaza ? 0.86 : 1.04
      card(0, type, pickups, x, size * 0.52 + 0.082 * Math.sin(t * 2.9 + x), z, size, (size * 40) / 48)
      shine(x, 0.5, z, 1.84, [0xff3f11, 0xff9f29, 0x55ffdb][type], 0.34)
    }
    let near = Infinity
    for (const o of g.orbs) {
      const d = distance(o, p)
      const color = o.beer ? 0xffb424 : o.boss ? 0xff6515 : 0x39dfef
      if (d < near) {
        near = d
        light.fire.value.set(o.x, o.z, 2.1)
      }
      const diameter = o.radius * (o.beer ? 3.5 : 2.7)
      if (o.beer) shadow(o.x, o.z, diameter)
      card(
        o.beer ? 2 : o.boss ? 1 : 0,
        Math.floor(t * 13) % 4,
        orbs,
        o.x,
        o.y,
        o.z,
        diameter,
        diameter,
        0,
        0,
        1,
        o.beer ? (o.life - 4.4) * 7.5 : 0
      )
      shine(o.x, o.y, o.z, o.radius * 6.2, color, 0.44)
      for (let j = 1; j <= 3; j++) {
        const size = o.radius * (1 - j * 0.18)
        shine(o.x - j * o.dx * 0.023, o.y, o.z - j * o.dz * 0.023, 2.67 * size, color, 0.6)
      }
    }
    particles(dt)
    for (const group of [shade, ring, halo, cards]) group.done()
  }
  return {
    event,
    render,
    clear() {
      bits.length = waves.length = remains.length = 0
    },
  }
}
