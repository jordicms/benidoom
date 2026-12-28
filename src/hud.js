import { radar } from './radar.js'
import { angleDiff, direction, clamp, seals, bossHome } from './level.js'
import { weapons } from './game.js'
import { rounds, litrona } from './tardeo.js'

const $ = (id) => document.getElementById(id)
const text = (id, value) => {
  const el = $(id)
  if (el.textContent !== value) el.textContent = value
}
const gold = '#ffc456',
  milk = '#fff2c8',
  ink = '#110e19',
  cyan = '#79f9e3',
  silver = '#c5bbba'
const digits = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001010010010',
  '111101111101111',
  '111101111001111',
]

function statusPanel(art) {
  const panel = $('status'),
    ctx = panel.getContext('2d')
  ctx.imageSmoothingEnabled = false
  const fill = (color, x, y, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function number(str, x, y, shade) {
    for (const digit of str) {
      const bits = digits[digit]
      for (let i = 0; i < bits.length; i++)
        if (bits[i] === '1') {
          fill(shade, x + (i % 3) * 3, y + Math.floor(i / 3) * 3, 3, 3)
        }
      x += 12
    }
  }
  function label(msg, x, y, color, size = 12) {
    ctx.font = size + 'px Jersey'
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    ctx.fillText(msg, x, y)
  }
  function block(x, w, y = 3) {
    fill(ink, x, y, w, 46 - y)
    fill('#9c8b7b', x + 2, y + 2, w - 4, 38)
    fill('#52434b', x + 2, y + 3, w - 4, 39)
    fill('#281e2a', x + 3, y + 5, w - 6, 37)
    fill('#201b27', x + 4, y + 6, w - 8, 34)
    fill('#17121c', x + 4, y + 24, w - 8, 15)
    for (const i of [x + 4, x + w - 7]) {
      fill('#6d5860', i, y + 6, 3, 3)
      fill(ink, i + 1, y + 7, 2, 2)
      fill('#6d5860', i, 38, 3, 3)
      fill(ink, i + 1, 39, 2, 2)
    }
  }
  let last = ''
  return (game) => {
    const p = game.player,
      hp = p.health,
      shield = p.armor,
      t = game.elapsed + game.intro
    const face = !hp
      ? 5
      : p.hurt > 0.14
        ? 4
        : p.cool > weapons[p.weapon].cycle * 0.68
          ? 3
          : t % 5 < 0.79
            ? 1
            : t % 5 > 4.33
              ? 2
              : 0
    const key = [hp, shield, face, p.shells, p.weapon].join()
    if (last === key) return
    last = key
    panel.setAttribute(
      'aria-label',
      'Salud ' +
        hp +
        ', coraza ' +
        shield +
        ', ' +
        weapons[p.weapon].name +
        (p.weapon ? ', munición infinita' : ', ' + p.shells + ' cartuchos')
    )
    ctx.clearRect(0, 0, 376, 46)
    for (const [x, w] of [
      [0, 82],
      [81, 82],
      [213, 82],
      [294, 82],
    ])
      block(x, w)
    block(162, 52, 0)
    fill(ink, 165, 4, 46, 42)
    fill(hp < 30 ? '#971f26' : '#432633', 167, 6, 42, 39)
    ctx.drawImage(art.face, 48 * face, 48 * (hp > 67 ? 0 : hp > 30 ? 1 : 2), 48, 48, 167, 4, 42, 42)
    for (const [i, name] of ['SALUD', 'CORAZA', 'ARMA', 'MUNICIÓN'].entries()) {
      const x = [41, 122, 254, 335][i]
      label(name, x, 18, silver)
    }
    for (const [n, x, tone] of [
      [hp, 29, hp < 30 ? '#ff633a' : milk],
      [shield, 110, cyan],
      [p.shells, 323, gold],
    ]) {
      if (x === 323 && p.weapon === 1) {
        label('∞', x + 17, 38, cyan, 27)
      } else {
        const s = n.toString()
        const offset = x + 6 * (3 - s.length)
        number(s, offset + 1, 24, '#7f3f35')
        number(s, offset, 22, tone)
      }
    }
    ctx.drawImage(art.pickups, 0, 0, 48, 40, 7, 21, 21, 17)
    ctx.drawImage(art.pickups, 96, 0, 48, 40, 88, 21, 21, 17)
    ctx.drawImage(art.pickups, 48, 0, 48, 40, 302, 21, 21, 17)
    label(p.weapon ? 'PISTOLA' : 'ESCOPETA', 254, 34, p.weapon ? cyan : gold, 15)
  }
}

function gunView(art) {
  const canvas = $('overlay'),
    c = canvas.getContext('2d')
  function resize() {
    canvas.width = innerWidth
    canvas.height = innerHeight
    c.imageSmoothingEnabled = false
  }
  function draw(p, t, still, hit = false, plaza = false) {
    const w = canvas.width,
      h = canvas.height,
      u = Math.min(h / 418, w / 367)
    const mx = w / 2,
      my = h / 2
    const height = $('status').getBoundingClientRect().height
    const k = still ? 0 : 1,
      side = k * (Math.sin(p.walk * 0.5) * 6 + Math.sin(t * 1.94) * 1.5)
    const slide = clamp(1 - p.cool / weapons[p.weapon].cycle, 0, 1)
    const handle = p.weapon ? +(slide < 0.36) : slide < 0.43 || slide > 0.86 ? 0 : slide < 0.55 || slide > 0.75 ? 1 : 2
    const size = Math.min(h * (plaza ? 0.3 : 0.352), w * 0.58) / 144
    const gx = Math.round(mx + side * u)
    const gy = Math.round(
      h -
        height * 0.86 -
        144 * size +
        (k * (Math.abs(Math.sin(p.walk)) * 3 + 1.5 * Math.sin(t * 2.7)) -
          k * 12 * p.kick +
          98 * Math.sin((p.switching / 0.24) * Math.PI)) *
          u
    )
    c.clearRect(0, 0, w, h)
    if (p.kick > 0.32) {
      const y = gy + size * (p.weapon ? 28 : 13)
      c.save()
      c.translate(gx, y)
      const radius = u * (p.weapon ? 38 : 78) * p.kick
      for (const [col, f] of [
        [p.weapon ? cyan : '#ff6611', 1],
        [gold, 0.72],
        [milk, 0.54],
      ]) {
        c.fillStyle = col
        c.beginPath()
        for (let i = 0; i < 28; i++) {
          const a = (i / 14) * Math.PI,
            r = (i % 2 ? 0.24 : i % 4 ? 0.67 : 1) * radius * f
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        }
        c.closePath()
        c.fill()
      }
      c.restore()
    }
    c.drawImage(
      art.weapons,
      208 * handle,
      p.weapon * 144,
      208,
      144,
      Math.round(gx - 104 * size),
      gy,
      Math.round(208 * size),
      Math.round(144 * size)
    )
    const b = Math.max(2, Math.round(u * 1.2)),
      d = (3 + p.kick * 3) * b
    c.save()
    c.translate(Math.round(mx), Math.round(my))
    if (p.hit > 0) c.rotate(Math.PI / 4)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      c.fillStyle = '#120e15bc'
      c.fillRect(-b * 0.5 - 1, d - 1, b + 2, 3 * b + 2)
      c.fillStyle = p.hit > 0 ? '#ff4829' : hit ? gold : milk
      c.fillRect(-b * 0.5, d, b, 3 * b)
    }
    c.fillStyle = milk
    c.fillRect(-b * 0.5, -b * 0.5, b, b)
    c.restore()
    if (p.hurt > 0.17) {
      c.save()
      c.translate(mx, my)
      c.rotate(angleDiff(p.from - p.yaw))
      c.translate(0, -0.17 * h)
      c.fillStyle = '#ff3715'
      c.beginPath()
      c.moveTo(0, -9 * u)
      c.lineTo(9 * u, 4 * u)
      c.lineTo(0, u)
      c.lineTo(-9 * u, 4 * u)
      c.closePath()
      c.fill()
      c.restore()
    }
  }
  function clear() {
    c.clearRect(0, 0, canvas.width, canvas.height)
  }
  resize()
  return { draw, clear, resize }
}

export function hud(arena, art) {
  const renderMap = radar(arena),
    status = statusPanel(art),
    gun = gunView(art)
  const mini = $('radar').querySelector('canvas'),
    gems = Array.from($('gems').children)
  function plan(g) {
    renderMap($('plan'), g, true)
    const duel = g.level === 'duelo'
    const list = g.plaza ? [...rounds, litrona] : [...seals, bossHome]
    $('map').querySelector('h2').textContent = g.plaza ? 'La plaza' : 'Casco urbano'
    $('route').replaceChildren()
    list.forEach(({ name }, i) => {
      if (duel && i !== g.stage) return
      const stop = document.createElement('li')
      const marker = document.createElement('span')
      marker.textContent = i < list.length - 1 ? i + 1 : '◆'
      stop.append(marker, name)
      stop.classList.toggle('sealed', i < g.stage)
      if (i === g.stage) stop.setAttribute('aria-current', 'step')
      $('route').append(stop)
    })
    const n = g.enemies.length
    const hint = g.plaza
      ? g.boss
        ? 'Esquiva las jarras de lado. Con cada trago se mueve y dispara más rápido.'
        : 'Corazón al ' + g.heart.hp + ' %. Frena a los trasgos en patinete y esquiva las jarras de sus padres.'
      : g.boss
        ? 'Vuelve a Sant Tomàs y vence al Campanero.'
        : g.rift.open
          ? 'Dispara al núcleo para cerrar la brecha.'
          : n === 1
            ? 'Elimina al último guardián para exponer el núcleo.'
            : 'Elimina a los ' + n + ' guardianes para exponer el núcleo.'
    text('route-hint', hint)
  }
  function objective(g) {
    const r = g.rift,
      boss = g.boss
    const defending = !!g.heart && !boss
    const bar = $('defense')
    $('briefing').hidden = !(g.ready && defending)
    bar.hidden = !defending
    if (defending) {
      const heart = g.heart
      text('heart-hp', heart.hp + '%')
      bar.querySelector('i').style.transform = 'scaleX(' + heart.hp / 100 + ')'
      bar.classList.toggle('danger', heart.hp < 35 || heart.flash > 0)
    }
    const progress = g.plaza && boss ? boss.drinks : g.stage + (g.intermission > 0 ? 1 : 0)
    for (let i = 0; i < 3; i++) gems[i].classList.toggle('closed', i < progress)
    const fighting = !!boss?.awake
    $('boss').hidden = !fighting
    if (fighting) {
      text('boss-name', boss.name)
      $('life').classList.toggle('quarters', g.plaza)
      $('life').firstElementChild.style.transform = 'scaleX(' + clamp(boss.hp / boss.maxHp, 0, 1) + ')'
    }
    if (g.plaza) {
      if (boss) {
        text('objective', 'Tragos ' + boss.drinks + '/3')
        text('goal', boss.drinking > 0 ? '¡Dispara ahora!' : boss.drinks >= 2 ? 'Esquiva el abanico' : 'Esquiva las jarras')
      } else {
        text('objective', 'Oleada ' + (g.stage + 1) + '/3')
        text('goal', g.intermission > 0 ? 'Recoge suministros' : 'Defiende el corazón')
      }
    } else {
      text('objective', 'Brechas ' + g.stage + '/3')
      text(
        'goal',
        fighting
          ? 'Vence al Campanero'
          : !r
            ? 'Vuelve a Sant Tomàs'
            : r.open
              ? 'Dispara al núcleo'
              : g.enemies.length === 1
                ? 'Queda un guardián'
                : 'Elimina a ' + g.enemies.length + ' guardianes'
      )
    }
  }
  let message = '',
    expires = 0,
    nextMap = 0
  function notify(msg, g, time = 1.55) {
    message = msg
    expires = g.elapsed + time
  }
  function update(g, settings, touch, locked, assisted) {
    const p = g.player,
      t = g.elapsed,
      clock = t + g.intro
    status(g)
    gun.draw(p, clock, settings.gentle, g.targets(assisted).length > 0, g.plaza)
    if (clock >= nextMap || clock < nextMap - 0.12) {
      renderMap(mini, g)
      const location = arena
        .streetName(p)
        .replace(/^Carrer /, 'C. ')
        .replace(/^Plaça /, 'Pl. ')
      text('street', location)
      nextMap = clock + 0.081
    }
    objective(g)
    $('hit').style.opacity = String(Math.max(p.hurt * (settings.gentle ? 0.72 : 1.55), p.boost * 0.72))
    $('hit').style.filter = p.boost > p.hurt ? 'hue-rotate(70deg)' : ''
    text('notice', t < expires ? message : '')
    const a = angleDiff(direction(p, g.waypoint) - p.yaw)
    $('arrow').style.transform = 'rotate(' + a + 'rad)'
    text('range', Math.ceil(g.distance) + ' m')
    $('stop').hidden = locked && !touch
    text(
      'tutorial',
      t < 6 && !g.shots
        ? touch
          ? 'Arrastra para apuntar · Mantén la mira para disparar'
          : locked
            ? 'WASD  Mover   ·   Clic  Disparar   ·   M  Plano   ·   Esc  Pausa'
            : 'WASD  Mover   ·   Arrastra con el botón derecho para apuntar   ·   Clic  Disparar'
        : ''
    )
  }
  return {
    update,
    notify,
    resize: gun.resize,
    clear() {
      nextMap = 0
      gun.clear()
      $('hit').style.opacity = 0
      message = ''
      expires = 0
    },
    plan,
  }
}
