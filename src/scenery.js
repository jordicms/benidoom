import * as T from 'three'
import { paint, radial, paving } from './materials.js'
import { random } from './level.js'

function geometry(source, name) {
  const geo = new T.BufferGeometry()
  for (const attr of ['position', 'color', 'normal', 'uv']) {
    const data = source[name + '.' + attr]
    if (data) geo.setAttribute(attr, new T.BufferAttribute(data, attr === 'uv' ? 2 : 3))
  }
  return geo
}

function facet(scene, geo, mat, shadow = true) {
  const mesh = new T.Mesh(geo, mat)
  mesh.castShadow = shadow
  mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}

function instances(scene, mat, geo, shadow = true) {
  const list = []
  function add(color, x, y, z, w, h, d, yaw = 0, rx = 0, rz = 0) {
    list.push({ color, x, y, z, w, h, d, yaw, rx, rz })
  }
  add.flush = () => {
    if (!list.length) return
    const mesh = new T.InstancedMesh(geo, mat, list.length)
    const p = new T.Object3D(),
      c = new T.Color()
    list.forEach((v, i) => {
      p.position.set(v.x, v.y, v.z)
      p.rotation.set(v.rx, v.yaw, v.rz, 'YXZ')
      p.scale.set(v.w, v.h, v.d)
      p.updateMatrix()
      mesh.setMatrixAt(i, p.matrix)
      mesh.setColorAt(i, c.set(v.color))
    })
    mesh.castShadow = shadow
    mesh.receiveShadow = shadow
    scene.add(mesh)
    list.length = 0
  }
  return add
}

function streets(scene, city, map, box) {
  const floor = facet(scene, new T.PlaneGeometry(340, 340), city('floor', paving(), false), false)
  floor.position.set(-952, -0.014, -274)
  floor.rotation.x = -Math.PI / 2
  floor.material.map.repeat.set(78, 78)
  const pos = [],
    uv = []
  const roadTexture = paving(true)
  function stripe(a, b, t, width, length, col, offset = 0, h = 0.019) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz)
    box(
      col,
      a[0] + (dx * t - dz * offset) / l,
      h,
      a[1] + (dz * t + dx * offset) / l,
      length,
      0.008,
      width,
      Math.atan2(-dz, dx)
    )
  }
  for (const street of map.streets) {
    if (!['residential', 'service'].includes(street.kind)) continue
    for (let i = 1; i < street.points.length; i++) {
      const a = street.points[i - 1],
        b = street.points[i]
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz),
        w = street.width
      if (!len) continue
      const axis = ([x, z], k, l) => [x + (-k * dz * w * 0.5 + dx * l) / len, 0.001, z + (k * dx * w * 0.5 + dz * l) / len]
      const corners = [axis(a, 1, -0.38), axis(b, 1, 0.38), axis(b, -1, 0.38), axis(a, -1, -0.38)]
      for (const j of [0, 1, 2, 2, 3, 0]) {
        pos.push(...corners[j])
        uv.push(j === 0 || j === 3 ? 0 : (len + 0.76) / 4, j < 2 ? w / 4 : 0)
      }
      if (street.width < 6 || len < 1) continue
      for (const side of [1, -1]) {
        stripe(a, b, len / 2, 0.22, len, 0xc3b9a2, (w / 2 + 0.1) * side, 0.011)
        stripe(a, b, len / 2, 0.075, len, 0xe2d6be, (w / 2 - 0.21) * side)
      }
      for (let d = 2; d < len - 2; d += 4.5) stripe(a, b, d, 0.11, 1.9, 0xf6e9d8)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  facet(scene, geo, city('floor', roadTexture, false), false)
  for (const [x, z, r] of [
    [-974, -237, 0.11],
    [-970, -267.5, 0.116],
    [-966, -322, 0.01],
  ]) {
    for (let i = -4; i <= 4; i++) box(0xe4ddca, x + i * 0.691, 0.018, z + i * 0.691 * r, 0.394, 0.012, 3.8, -r)
  }
  for (const z of [-240, -262]) {
    const x = -972 - (z + 252) * 0.114
    box(0xe9ceba, x + 8.9, 0.003, z, 10, 0.017, 0.19, -0.25)
    box(0x975e51, x + 8.9, 0.002, z + 0.5, 10, 0.015, 0.29, -0.25)
  }
}

function frondTexture(rand) {
  return paint(512, 128, (c, w, h) => {
    c.fillStyle = '#fffded'
    c.beginPath()
    c.moveTo(0, h / 2 - 3)
    c.lineTo(w, h / 2)
    c.lineTo(0, h / 2 + 3)
    c.fill()
    for (const side of [-1, 1])
      for (let i = 8; i < 116; i++) {
        const u = i / 116,
          x = u * w
        const length = (0.76 + rand() * 0.32) * Math.sqrt(Math.sin(Math.PI * u))
        const end = x + (w - x) * 0.15 + rand() * 12
        const y = h / 2 + side * h * 0.46 * length
        c.fillStyle = rand() < 0.3 ? '#aab682' : '#f6edd0'
        c.beginPath()
        c.moveTo(x, 64)
        c.lineTo(x + 7, 64)
        c.lineTo(end - 7, y - side * 4)
        c.lineTo(end + rand() * 11, y)
        c.lineTo(end - 10, y - side * 2)
        c.fill()
      }
  })
}

function trees(scene, rand) {
  const leaf = paint(256, 256, (c, w, h) => {
    for (let i = 0; i < 1320; i++) {
      const a = rand() * 6.283,
        r = rand() ** 0.59 * 114
      const x = w / 2 + Math.cos(a) * r,
        y = h / 2 + Math.sin(a) * r
      const l = 4 + rand() * 8
      const v = Math.floor(90 + rand() * 144)
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
      c.beginPath()
      c.ellipse(x, y, l, l * 0.45, a + rand(), 0, Math.PI * 2)
      c.fill()
    }
  })
  const mat = (map) => new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.47 })
  const canopy = instances(scene, mat(leaf), new T.PlaneGeometry())
  const palm = new T.PlaneGeometry(1, 1, 9, 2).translate(0.5, 0, 0).rotateX(-Math.PI / 2)
  const pos = palm.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i)
    pos.setY(i, 0.31 * Math.sin(t * 2.75) - 0.39 * t * t - 0.22 * Math.abs(pos.getZ(i)))
  }
  palm.computeVertexNormals()
  const leaves = instances(scene, mat(frondTexture(rand)), palm)
  return { canopy, leaves }
}

export function buildScenery(scene, arena, arrays, city) {
  const { map } = arena
  for (const name of ['skin', 'tops', 'town', 'shops', 'carpentry', 'church', 'glass']) {
    if (!arrays[name + '.position']) continue
    facet(scene, geometry(arrays, name), city(name))
  }
  const rand = random(677)
  const plain = city('plain', null, false)
  const cube = new T.BoxGeometry()
  const box = instances(scene, plain, cube)
  const tube = instances(scene, plain, new T.CylinderGeometry(1, 1, 1, 9))
  const ball = instances(scene, plain, new T.IcosahedronGeometry(1, 1))
  const bench = instances(scene, city('bench'), geometry(arrays, 'bench'))
  const cone = instances(scene, plain, new T.ConeGeometry(1, 1, 6))
  const lit = instances(scene, new T.MeshBasicMaterial(), cube, false)
  const glow = radial(),
    plane = new T.PlaneGeometry()
  const pool = instances(
    scene,
    new T.MeshBasicMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
    plane,
    false
  )
  const dark = instances(
    scene,
    new T.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0.83, depthWrite: false }),
    plane,
    false
  )
  const halo = new T.SpriteMaterial({
    map: glow,
    color: 0xff751c,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.71,
  })
  const { canopy, leaves } = trees(scene, rand)
  const addGlow = (x, y, z, scale) => {
    const sprite = new T.Sprite(halo)
    sprite.userData.lamp = true
    sprite.position.set(x, y, z)
    sprite.scale.setScalar(scale)
    scene.add(sprite)
  }
  const contact = (x, z, w, d = w, angle = 0) => dark(0x110b16, x, 0.041, z, w, d, 1, angle, -Math.PI / 2)
  const light = (x, z, w, d = w) => pool(0xff8024, x, 0.047, z, w, d, 1, 0, -Math.PI / 2)
  streets(scene, city, map, box)
  for (let i = 0; i < arrays.detail.length; i += map.stride) {
    box(...arrays.detail.subarray(i + 1, i + map.stride))
  }
  for (const [type, ...args] of map.solids) ({ box, tube, ball })[type](...args)
  const m = map.mural
  const painting = facet(scene, new T.PlaneGeometry(m.w, m.h), city('mural', undefined, false), false)
  painting.position.set(m.x, m.y, m.z)
  painting.rotation.y = m.angle
  painting.material.side = T.FrontSide
  for (const [text, x, y, z, angle, w, h, bg, fg] of map.signs) {
    const label = paint(768, 96, (c, sx, sy) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, sx, sy)
      }
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '900 82px sans-serif'
      c.fillText(text, sx / 2, sy / 2, sx * 0.98)
    })
    const sign = facet(scene, new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: label, alphaTest: 0.4 }), false)
    sign.position.set(x, y, z)
    sign.rotation.y = angle
  }
  // Sombras de contacto en el encuentro de cada fachada con la acera.
  for (const p of map.buildings)
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [u, v] = p[(i + 1) % p.length]
      const len = Math.hypot(x - u, z - v)
      if (len > 1) contact((x + u) / 2, (z + v) / 2, len * 1.65, 2.1, Math.atan2(z - v, u - x))
    }
  for (const { type, x, z, w, d, height: h, angle: a } of arena.objects) {
    const k = 0x211c29
    if (type === 'palm') {
      tube(0x865641, x, h / 2, z, 0.24, h, 0.24)
      for (let y = 0.12; y < h - 0.2; y += 0.32) tube(0x4c3738, x, y, z, 0.266, 0.131, 0.266, y)
      for (let i = 0; i < 25; i++) {
        const yaw = 2.4 * i,
          r = 2.9 + rand() * 1.38
        leaves([0x496533, 0x354735, 0x82612d][i % 3], x, h, z, r, r * 0.44, r, yaw, 0, i * 0.063 - 0.61)
      }
      contact(x, z, 3.2)
      box(0x6e5141, x, 0.014, z, 1.23, 0.037, 1.23, -0.09)
    } else if (type === 'tree') {
      const r = Math.min(3.2, Math.max(1.35, h * 0.82))
      tube(0x51393a, x, 1.89, z, 0.147, 3.82, 0.147)
      contact(x, z, 2.6)
      contact(x, z, 7)
      for (let j = 0; j < 6; j++) {
        const yaw = 2.4 * j,
          len = r * (0.41 + rand() * 0.27)
        const u = Math.cos(yaw) * len,
          v = -Math.sin(yaw) * len
        const alt = rand() * 1.44 + 3.68
        const l = Math.hypot(len, alt - 2.28)
        tube(0x493637, x + u / 2, 1.14 + alt * 0.5, z + v / 2, 0.073, l, 0.073, yaw, 0, -Math.asin(len / l))
        const size = r * (1.12 + rand() * 0.41)
        for (let i = 0; i < 6; i++)
          canopy(
            i % 2 ? 0x597346 : 0x958545,
            x + u,
            alt + rand() * 0.51,
            z + v,
            size,
            size * 0.89,
            1,
            yaw + i * 2.11,
            rand() * 3,
            rand() * 3
          )
      }
    } else if (type === 'lamp') {
      tube(k, x, 1.99, z, 0.061, 4, 0.061)
      tube(0x443b3c, x, 0.57, z, 0.108, 1.14, 0.108)
      tube(k, x, 0.17, z, 0.172, 0.34, 0.172)
      for (const y of [0.42, 1.09, 3.74, 4.36]) tube(k, x, y, z, y < 2 ? 0.13 : 0.25, 0.091, y < 2 ? 0.13 : 0.25)
      cone(k, x, 4.52, z, 0.385, 0.31, 0.385)
      lit(0xffdf8f, x, 4.05, z, 0.31, 0.56, 0.31)
      for (const u of [-0.16, 0.16]) for (const v of [-0.16, 0.16]) box(k, x + u, 4.05, z + v, 0.039, 0.57, 0.039)
      contact(x, z, 1.15)
      addGlow(x, 4.06, z, 2.5)
      light(x, z, 5.3)
    } else if (type === 'bench') {
      bench(0xffffff, x, 0.01, z, 1, 1, 1, a)
      contact(x, z, 3.12, 1.3, a)
    } else if (type === 'pot') {
      box(0x875546, x, 0.32, z, 0.78, 0.62, 0.78)
      box(0xc28762, x, 0.59, z, 0.85, 0.14, 0.85)
      box(0x362428, x, 0.676, z, 0.78, 0.035, 0.78)
      ball(0x617134, x, 0.82, z, 0.52, 0.33, 0.52)
      ball(0x7d8944, x - 0.17, 0.97, z + 0.04, 0.29, 0.26, 0.38)
      contact(x, z, 2)
    } else if (type === 'brick') {
      box(0xaa654e, x, 0.19, z, w, 0.38, d, a)
      box(0xe0c2ae, x, 0.41, z, w + 0.14, 0.12, d + 0.06, a)
      contact(x, z, 3.4, 1.5, a)
    } else if (type === 'font') {
      for (const [y, r, s] of [
        [0.11, 1.55, 0.22],
        [0.36, 1.34, 0.32],
        [0.55, 0.41, 0.62],
        [1.04, 0.93, 0.21],
        [1.3, 0.24, 0.45],
      ]) {
        tube(0xc8a289, x, y, z, r, s, r)
      }
      tube(0x488899, x, 0.56, z, 1.21, 0.049, 1.21)
      ball(0xc8a289, x, 1.53, z, 0.28, 0.28, 0.28)
      contact(x, z, 5.3)
    } else if (type === 'gate') {
      const n = Math.ceil(w / 2.5)
      const point = (u, v = 0) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]
      box(0x271f2c, x, 0.51, z, w, 1.05, 0.55, a)
      box(0x343040, x, 1.52, z, w, 0.33, 0.15, a)
      for (let i = 0; i <= n; i++) {
        const [u, v] = point((i / n - 0.5) * w)
        box(k, u, 1.14, v, 0.16, 2.32, 0.19, a)
        lit(0xff3411, u, 2.37, v, 0.16, 0.17, 0.19, a)
        addGlow(u, 2.4, v, 1.3)
      }
      for (let i = -w / 2 + 0.33; i < w / 2 - 0.22; i += 0.64) {
        const [u, v] = point(i)
        box(0xdf8540, u, 0.65, v, 0.27, 0.54, 0.56, a, 0, -0.55)
        box(k, u, 1.62, v, 0.076, 1.45, 0.09, a)
      }
      contact(x, z, w * 1.5, 2, a)
    }
  }
  // Guirnaldas entre las fachadas. Cada cable tiene una catenaria corta.
  function festoon(x, z, u, v, y) {
    const n = Math.round(Math.hypot(x - u, z - v) / 0.84),
      a = Math.atan2(z - v, u - x)
    const l = Math.hypot(x - u, z - v) / n
    const dip = (t) => y - 1.42 * (1 - (2 * t - 1) ** 2)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        b = x + (u - x) * t,
        c = z + (v - z) * t
      box(0x1b1824, b, dip(t), c, l + 0.055, 0.032, 0.032, a, 0, Math.atan2(dip(t + 0.5 / n) - dip(t - 0.5 / n), l))
      lit(i % 4 === 0 ? 0xff7c39 : 0xffd789, b, dip(t) - 0.087, c, 0.103, 0.15, 0.103)
      if (i % 2 === 0) addGlow(b, dip(t) - 0.087, c, 0.75)
    }
  }
  for (const f of [
    [-978, -236, -952, -242, 7.3],
    [-982, -271, -952, -264, 7.6],
    [-976, -304, -953, -301, 7.3],
    [-977, -319, -952, -323, 8],
    [-919, -287, -901, -289, 7],
    [-915, -224, -901, -229, 6.6],
    [-975, -281, -954, -279, 7.3],
    [-948, -335, -947, -320, 6.6],
    [-927, -332, -926, -317, 6.45],
    [-929, -239, -901, -245, 7.9],
  ])
    festoon(...f)
  for (const list of [box, tube, ball, bench, cone, lit, pool, dark, leaves, canopy]) list.flush()
}
