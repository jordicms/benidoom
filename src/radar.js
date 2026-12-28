import { limits, seals } from './level.js'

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
    const unit = full ? Math.min(w / (chart.width / scale), h / (chart.height / scale)) : 2.33
    c.save()
    c.clearRect(0, 0, w, h)
    c.translate(w / 2, h / 2)
    if (!full) c.rotate(-p.yaw)
    c.scale(unit, unit)
    if (full) c.translate(-x0 - chart.width / (2 * scale), -z0 - chart.height / (2 * scale))
    else c.translate(-p.x, -p.z)
    c.drawImage(chart, x0, z0, chart.width / scale, chart.height / scale)
    if (full) {
      c.font = '5.1px Jersey'
      c.textAlign = 'center'
      c.fillStyle = '#ffeece'
      c.shadowColor = '#130e18'
      c.shadowBlur = 3
      c.shadowOffsetY = 1
      for (const [name, x, z] of [
        ['SANT TOMÀS', -940, -295],
        ['IGLESIA', -941, -246],
        ['BAYER', -894, -279],
        ['EL TRINQUET', -937, -336],
        ['LES CREUS', -942, -221],
        ['FONT', -993, -281],
      ])
        c.fillText(name, x, z)
      c.shadowColor = 'transparent'
      c.shadowBlur = 0
      c.shadowOffsetY = 0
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
      for (let i = 0; i < g.stage; i++) diamond(seals[i].x, seals[i].z, 1.88, '#9b8e79')
    }
    diamond(g.target.x, g.target.z, full ? 3.2 : 3.5, '#ffb537')
    diamond(g.target.x, g.target.z, 1.36, '#fffada')
    c.fillStyle = '#ff4932'
    c.strokeStyle = '#2c101a'
    c.lineWidth = 0.25
    for (const e of g.enemies) {
      c.beginPath()
      c.arc(e.x, e.z, e.type === 2 ? 2.45 : 1.26, 0, Math.PI * 2)
      c.fill()
      c.stroke()
    }
    c.translate(p.x, p.z)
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
