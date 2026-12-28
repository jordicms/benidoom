import { pixels } from './pixels.mjs'

const ink = '140f1b',
  pit = '43182a',
  brass = 'ae5225',
  amber = 'fa8c17',
  gold = 'ffca33',
  cream = 'fff3ac',
  white = 'fffdeb'

// Asa hacia fuera. El mismo vaso sirve para el brindis y el proyectil.
function stein() {
  const g = pixels(30, 34)
  const { rect, poly, oval, line, dot } = g
  poly(ink, 15, 9, 25, 9, 28, 12, 28, 22, 25, 26, 17, 26)
  g.ctx.clearRect(20, 12, 6, 12)
  line('94b1c6', 18, 11, 25, 11, 2)
  line(white, 21, 11, 25, 11)
  rect('c8e9df', 25, 13, 2, 9)
  line('a1abba', 25, 22, 23, 24, 2)
  rect('d9eee4', 18, 24, 6, 1)
  poly(ink, 2, 6, 21, 6, 20, 28, 21, 31, 3, 31, 4, 27)
  rect('9a92a0', 4, 7, 16, 22)
  rect(brass, 5, 8, 14, 19)
  rect(amber, 6, 10, 11, 16)
  rect(gold, 6, 10, 6, 15)
  rect(cream, 6, 13, 2, 10)
  rect('de5512', 14, 12, 2, 13)
  line(white, 4, 9, 4, 21)
  rect(cream, 11, 14, 1, 6)
  rect('ffe484', 17, 12, 1, 11)
  rect('accbd0', 5, 28, 15, 2)
  rect(white, 5, 28, 5, 1)
  rect('e2f6ec', 13, 28, 3, 2)
  for (const [x, y] of [
    [11, 23],
    [9, 17],
    [15, 18],
    [13, 13],
    [15, 24],
  ])
    dot(cream, x, y)
  rect('d99958', 3, 6, 18, 5)
  for (const [x, y, w, h] of [
    [5, 7, 3, 3],
    [9, 5, 4, 3],
    [14, 6, 5, 4],
    [19, 7, 3, 3],
    [16, 10, 2, 4],
    [7, 10, 2, 2],
  ]) {
    oval('ffda8d', x, y + 1, w, h)
    oval(white, x, y - 1, w, h - 1)
  }
  rect(white, 3, 6, 17, 3)
  dot('fff0be', 4, 6)
  dot(amber, 12, 4)
  g.outline(ink)
  return g.canvas
}
const mug = stein()
export function pint(g, x, y, angle = 0) {
  g.ctx.save()
  g.ctx.imageSmoothingEnabled = false
  g.ctx.translate(x, y)
  g.ctx.rotate(angle)
  g.ctx.drawImage(mug, -12, -17)
  g.ctx.restore()
}

export function beer(frame) {
  const g = pixels(40, 40)
  for (let i = 0; i < 8; i++) {
    const a = frame * 1.57 + i * 0.71,
      r = i % 2 ? 17 : 18
    g.oval([white, amber, gold][i % 3], 19 + Math.cos(a) * r, 19 + Math.sin(a) * r, i % 3 ? 1 : 2)
  }
  pint(g, 18, 20, 0)
  return g
}

// Corazón de esmalte y oro. Sus dos alas de azulejo cambian de posición
// al latir, conservando el contorno incluso sobre una fachada luminosa.
export function heart(frame) {
  const g = pixels(112, 88)
  const { both, poly, oval, line, dot, rect } = g
  const lift = [0, 3, 7, 3][frame]
  both(56, 44, () => {
    poly(ink, 13, -8, 30, -15, 52, -26 - lift, 51, -11 - lift, 44, -4, 49, -6, 42, 5, 36, 8, 40, 9, 36, 15, 24, 20, 13, 17)
    for (let j = 0; j < 3; j++) {
      const u = 50 - j * 6,
        v = -22 + j * 16 - (j === 0 ? lift : 0)
      poly('386988', 16, v + 15, 29, v + 11, u, v, u - 2, v + 9, u - 8, v + 15, 23, v + 19, 16, v + 17)
      poly('63cdcb', 17, v + 15, 27, v + 12, u, v, u - 3, v + 9, 26, v + 17)
      poly('deffde', 20, v + 15, 33, v + 10, u, v, u - 6, v + 9, 27, v + 16)
      line(white, 32, v + 11, u, v)
    }
    poly(pit, 0, -13, 10, -23, 24, -22, 31, -15, 31, -2, 25, 10, 7, 28, 0, 35)
    poly(brass, 0, -10, 11, -21, 23, -20, 29, -14, 29, -2, 23, 9, 0, 32)
    poly(gold, 0, -9, 10, -20, 21, -20, 28, -14, 28, -1, 20, 10, 0, 28)
    line(cream, 11, -20, 21, -20, 2)
    line(cream, 27, 0, 22, 8)
    poly('840d3d', 0, -6, 11, -17, 21, -17, 25, -12, 25, -1, 18, 9, 0, 26)
    poly('d90e45', 0, -4, 11, -15, 21, -15, 24, -10, 21, 1, 0, 22)
    poly('ff3249', 0, -5, 12, -14, 20, -14, 23, -10, 15, 2, 0, 16)
    poly('ff8061', 0, -3, 11, -13, 20, -13, 14, -10, 4, -1)
    poly('ffaf89', 21, -8, 20, -3, 8, 10, 15, 0)
    line('ff9b60', 2, 19, 10, 11)
    rect(white, 12, -12, 5, 2)
    dot(white, 18, -9)
    line(ink, 1, -17, 6, -25, 2)
    poly(brass, 0, -14, 7, -24, 0, -36)
    poly(gold, 0, -17, 5, -24, 0, -34)
    line(white, 1, -32, 3, -25)
    for (let i = 0; i < 3; i++) {
      const x = 11 + i * 7,
        y = -28 + i * 2
      line(amber, x, y, x + 2 + i, y - 4, 2)
      line(cream, x, y, x + 2 + i, y - 5)
    }
    rect(gold, 1, 31, 2, 4)
  })
  // Destello en el bisel y pulso blanco en el centro.
  const pink = ['ffae92', 'ffdd98', 'fffede', 'ffdeb2'][frame]
  poly(pink, 56, 40, 61, 45, 56, 54, 51, 45)
  line(white, 38, 27, 38, 39)
  line(white, 33, 33, 43, 33)
  oval(white, 38, 33, 1)
  g.outline(ink)
  return g
}

// Al caer quedan objetos de la terraza, confeti y espuma.
export function litter(type, frame) {
  const g = pixels(112, 112)
  const { line, rect, oval, poly, group } = g
  const lift = [24, 9, 0][frame]
  oval(ink, 56, 103, 34, 3)
  for (let i = 0; i < 38; i++) {
    const x = ((i * 41) % 88) + 11,
      y = 100 - ((i * 37) % 8) - Math.round((lift * ((i * 17) % 10)) / 6)
    line([cream, amber, 'fb3e38', '51daea', '6a3157'][i % 5], x, y, x + 2, y + (i % 3) - 1, 2)
  }
  if (type === 3) {
    group(52, 99 - lift, 1, () => {
      oval(ink, 0, -4, 14, 8)
      oval('ab1228', 0, -5, 13, 7)
      poly('fa4322', -13, -3, -9, -10, 1, -12, 9, -7, 11, -3)
      rect(cream, -16, -2, 22, 2)
      rect('ca262b', -25, 0, 30, 3)
      rect(ink, 2, -6, 7, 3)
    })
    line(ink, 60, 101, 83, 93 - lift, 4)
    line('a0bece', 60, 101, 83, 93 - lift)
  } else {
    for (let i = 0; i < (type === 5 ? 2 : 1); i++) {
      pint(g, 46 + i * 21, 91 - lift, i ? 1.67 : -1.64)
    }
    for (let i = 0; i < 14; i++)
      oval(i % 3 ? white : gold, 27 + ((i * 17) % 54), 100 - ((i * 7) % 6) - Math.round((lift * i) / 14), 2 + (i % 3), 2)
  }
  g.outline(ink)
  return g
}
