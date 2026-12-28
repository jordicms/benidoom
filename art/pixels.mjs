import { createCanvas } from '@napi-rs/canvas'
import { writeFile } from 'node:fs/promises'

// Coordenadas enteras, polígonos sin suavizar y paleta explícita. Los dos
// lados de una pose pueden compartir dibujo y tener articulaciones distintas.
export function pixels(w, h) {
  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')
  function ink(color) {
    ctx.fillStyle = '#' + color
  }
  function dot(color, x, y) {
    ink(color)
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
  }
  function rect(color, x, y, a, b) {
    ink(color)
    ctx.fillRect(Math.round(x), Math.round(y), a, b)
  }
  function line(color, x, y, u, v, size = 1) {
    ink(color)
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= n; i++)
      ctx.fillRect(Math.round(x + ((u - x) * i) / n), Math.round(y + ((v - y) * i) / n), size, size)
  }
  function poly(color, ...p) {
    ink(color)
    let top = h,
      bottom = 0
    for (let i = 1; i < p.length; i += 2) {
      top = Math.min(top, p[i])
      bottom = Math.max(bottom, p[i])
    }
    for (let y = Math.ceil(top); y <= bottom; y++) {
      const row = []
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const a = p[i + 1],
          b = p[j + 1]
        if (a > y !== b > y) row.push(Math.round(p[i] + ((y - a) / (b - a)) * (p[j] - p[i])))
      }
      row.sort((a, b) => a - b)
      for (let i = 0; i < row.length; i += 2) ctx.fillRect(row[i], y, row[i + 1] - row[i] + 1, 1)
    }
  }
  function oval(color, x, y, a, b = a) {
    ink(color)
    for (let j = -b; j <= b; j++) {
      const l = Math.round(a * Math.sqrt(1 - (j * j) / (b * b)))
      ctx.fillRect(Math.round(x) - l, Math.round(y) + j, l * 2 + 1, 1)
    }
  }
  function group(x, y, s, fn) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, 1)
    fn()
    ctx.restore()
  }
  function both(x, y, fn) {
    for (const side of [-1, 1]) group(x, y, side, () => fn(side))
  }
  function outline(ink, thickness = 1) {
    const mask = createCanvas(w, h),
      c = mask.getContext('2d')
    for (let i = -thickness; i <= thickness; i++)
      for (let j = -thickness; j <= thickness; j++) {
        if (Math.hypot(i, j) <= thickness) c.drawImage(canvas, i, j)
      }
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = '#' + ink
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'source-over'
    c.drawImage(canvas, 0, 0)
    ctx.drawImage(mask, 0, 0)
  }
  return { canvas, ctx, dot, line, rect, poly, oval, group, both, outline }
}

export async function sheet(name, cols, rows, render) {
  let out
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const { canvas } = render(i, j)
      out ??= createCanvas(canvas.width * cols, canvas.height * rows)
      out.getContext('2d').drawImage(canvas, i * canvas.width, j * canvas.height)
    }
  await writeFile('dist/' + name + '.png', out.toBuffer('image/png'))
}
