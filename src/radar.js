import { limits, seals } from './level.js'
import { plazaHeart, TRASGO } from './tardeo.js'

export function radar(arena) {
  const scale = 5,
    x0 = limits.left - 7,
    z0 = limits.top - 5
  const chart = document.createElement('canvas')
  chart.width = (limits.right + 7 - x0) * scale
  chart.height = (limits.bottom + 5 - z0) * scale
  const ctx = chart.getContext('2d')
  ctx.scale(scale, scale)
  ctx.translate(-x0, -z0)
  function poly(points) {
    ctx.beginPath()
    for (const [x, z] of points) ctx.lineTo(x, z)
    ctx.closePath()
  }
  ctx.fillStyle = '#24202b'
  ctx.fillRect(x0, z0, chart.width / scale, chart.height / scale)
  for (const s of arena.map.streets) {
    ctx.beginPath()
    for (const [x, z] of s.points) ctx.lineTo(x, z)
    ctx.lineWidth = s.width
    ctx.strokeStyle = '#37323d'
    ctx.stroke()
  }
  ctx.fillStyle = '#604747'
  ctx.strokeStyle = '#a57559'
  ctx.lineWidth = 0.2
  for (const p of arena.map.buildings) {
    poly(p)
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle = '#241926'
  ctx.strokeStyle = '#ec8859'
  for (const { points } of arena.walls) {
    if (arena.map.buildings.includes(points)) continue
    poly(points)
    ctx.fill()
    ctx.stroke()
  }
  function draw(canvas, g, full = false) {
    const { width: w, height: h } = canvas,
      c = canvas.getContext('2d'),
      p = g.player
    // Ampliar Bayer mientras todos los actores caben en la plaza. Si el
    // combate se desplaza a otra calle, recuperar el plano completo.
    const local = (a) => Math.abs(a.x - plazaHeart.x) < 25 && Math.abs(a.z - plazaHeart.z) < 31
    const close = g.plaza && local(p) && g.enemies.every(local)
    const unit = full
      ? close
        ? w / 61
        : Math.min(w / (chart.width / scale), h / (chart.height / scale))
      : close
        ? 3.2
        : 2.33
    c.save()
    c.clearRect(0, 0, w, h)
    c.translate(w / 2, h / 2)
    if (!full) c.rotate(-p.yaw)
    c.scale(unit, unit)
    if (full && close) c.translate(-plazaHeart.x, -plazaHeart.z)
    else if (full) c.translate(-x0 - chart.width / (2 * scale), -z0 - chart.height / (2 * scale))
    else c.translate(-p.x, -p.z)
    c.fillStyle = '#24202b'
    c.fillRect(x0 - 10, z0 - 10, chart.width / scale + 20, chart.height / scale + 20)
    c.drawImage(chart, x0, z0, chart.width / scale, chart.height / scale)
    if (full) {
      c.font = close ? '3.55px Jersey' : '7.8px Jersey'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#ffeece'
      c.strokeStyle = '#170e19'
      c.lineWidth = 1.4
      c.lineJoin = 'round'
      for (const [name, x, z, angle] of close
        ? [
            ['TEATRE', -932, -272, 0.25],
            ['IGLESIA', -936, -246, 0.25],
            ['BAYER', -901, -274, 1.5],
            ['EL CAMPANAR', -899, -232, 1.5],
            ['LES CREUS', -930, -224, 0.25],
          ]
        : [
            ['SANT TOMÀS', -956, -294, -1.49],
            ['IGLESIA', -941, -247, 0.25],
            ['BAYER', -901, -287, 1.5],
            ['EL TRINQUET', -939, -337, -0.04],
            ['LES CREUS', -941, -224, 0.25],
            ['MOSSÉN OLIVER', -991, -262, 0.06],
          ]) {
        c.save()
        c.translate(x, z)
        c.rotate(angle)
        c.strokeText(name, 0, 0)
        c.fillText(name, 0, 0)
        c.restore()
      }
    }
    c.beginPath()
    c.moveTo(p.x, p.z)
    for (const q of g.path) c.lineTo(q.x, q.z)
    c.strokeStyle = '#ffd992'
    c.lineWidth = full ? 0.52 : 0.81
    c.setLineDash(full ? [1.6, 0.93] : [1.16, 0.83])
    c.stroke()
    c.setLineDash([])
    const diamond = (x, z, r, col) => {
      c.fillStyle = col
      c.beginPath()
      c.moveTo(x - r, z)
      c.lineTo(x, z - r)
      c.lineTo(x + r, z)
      c.lineTo(x, z + r)
      c.closePath()
      c.fill()
    }
    if (full) {
      for (const q of g.pickups) {
        c.fillStyle = ['#fff0cc', '#e89645', '#8cd5f5'][q.type]
        c.fillRect(q.x - 0.6, q.z - 0.6, 1.2, 1.2)
      }
      if (!g.plaza)
        for (const [i, seal] of seals.entries()) {
          const active = i === g.stage
          const color = active ? '#ffc25e' : i < g.stage ? '#79f9e3' : '#beafa4'
          const { x, z } = seal
          if (active) {
            diamond(x, z, 6, '#160f1c')
            diamond(x, z, 5.25, color)
            c.fillStyle = '#160f1c'
          } else {
            c.fillStyle = '#160f1c'
            c.strokeStyle = color
            c.lineWidth = 0.6
            c.beginPath()
            c.arc(x, z, 4.35, 0, Math.PI * 2)
            c.fill()
            c.stroke()
            c.fillStyle = color
          }
          c.font = '9px Jersey'
          c.fillText(String(i + 1), x, z + 0.1)
        }
    }
    if ((!full || g.target !== g.rift) && g.target !== g.heart) {
      diamond(g.target.x, g.target.z, close ? 2.75 : full ? 3.2 : 3.5, '#ffb537')
      diamond(g.target.x, g.target.z, 1.36, '#fffada')
    }
    c.fillStyle = '#ff4932'
    c.strokeStyle = '#2c101a'
    c.lineWidth = 0.25
    for (const e of g.enemies) {
      c.beginPath()
      c.arc(e.x, e.z, e.boss ? 2.1 : e.type === TRASGO ? 0.9 : 1.26, 0, Math.PI * 2)
      c.fill()
      c.stroke()
    }
    if (g.heart && !g.boss) {
      c.save()
      c.translate(g.heart.x, g.heart.z)
      if (!full) c.rotate(p.yaw)
      const factor = full && close ? 0.62 : 0.95
      c.scale(factor, factor)
      c.beginPath()
      c.moveTo(0, 2.4)
      c.lineTo(-2.2, -0.2)
      c.bezierCurveTo(-3.4, -2.5, -1.2, -3.3, 0, -1.7)
      c.bezierCurveTo(1.2, -3.3, 3.4, -2.5, 2.2, -0.2)
      c.closePath()
      c.strokeStyle = '#fff4bf'
      c.lineWidth = 0.85
      c.stroke()
      c.fillStyle = '#f72a63'
      c.fill()
      c.restore()
    }
    c.translate(p.x, p.z)
    if (close) c.scale(0.61, 0.61)
    c.rotate(p.yaw)
    c.beginPath()
    c.moveTo(-2.87, 2.4)
    c.lineTo(0, -4.32)
    c.lineTo(2.87, 2.4)
    c.lineTo(0, 1.21)
    c.closePath()
    c.strokeStyle = '#170f1b'
    c.lineWidth = 1.6
    c.stroke()
    c.fillStyle = '#6bffe9'
    c.fill()
    c.restore()
  }
  return draw
}
