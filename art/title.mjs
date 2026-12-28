import { pixels } from './pixels.mjs'
import { random } from '../src/level.js'

// Letras propias en una retícula de 42 filas. Los huecos se sustraen antes de
// iluminar los cantos para que las muescas también proyecten su sombra.
const type = {
  B: [
    25,
    [0, 0, 20, 0, 24, 4, 24, 17, 21, 20, 25, 23, 25, 37, 20, 42, 0, 42],
    [9, 7, 14, 7, 16, 9, 16, 15, 14, 17, 9, 17],
    [9, 24, 15, 24, 16, 25, 16, 33, 14, 35, 9, 35],
  ],
  E: [22, [0, 0, 22, 0, 22, 8, 9, 8, 9, 17, 20, 17, 20, 24, 9, 24, 9, 34, 22, 34, 22, 42, 0, 42]],
  N: [26, [0, 0, 9, 0, 18, 22, 18, 0, 26, 0, 26, 42, 17, 42, 8, 20, 8, 42, 0, 42]],
  I: [10, [0, 0, 10, 0, 10, 42, 0, 42]],
  D: [26, [0, 0, 19, 0, 26, 7, 26, 35, 19, 42, 0, 42], [9, 8, 14, 8, 17, 11, 17, 31, 14, 34, 9, 34]],
  O: [
    26,
    [6, 0, 20, 0, 26, 6, 26, 36, 20, 42, 6, 42, 0, 36, 0, 6],
    [11, 7, 15, 7, 17, 9, 17, 32, 15, 35, 11, 35, 9, 32, 9, 9],
  ],
  M: [34, [0, 0, 10, 0, 17, 17, 24, 0, 34, 0, 34, 42, 25, 42, 25, 19, 18, 34, 16, 34, 9, 19, 9, 42, 0, 42]],
}

export function title() {
  const rand = random(31),
    word = 'BENIDOOM'
  const w = [...word].reduce((n, c) => n + type[c][0] + 3, 0) + 12
  const g = pixels(w, 59),
    mask = pixels(w, 59)
  let left = 5
  for (const char of word) {
    const [advance, ...rings] = type[char]
    mask.group(left, 4, 1, () => {
      for (let i = 0; i < rings.length; i++) mask.poly(i ? '000000' : 'ffffff', ...rings[i])
    })
    left += advance + 3
  }
  const bytes = mask.ctx.getImageData(0, 0, w, 59).data
  function at(i, j) {
    return i >= 0 && i < w && j >= 0 && j < 59 && bytes[4 * (j * w + i)] > 0
  }
  const colors = [
    'fff4d6',
    'ffe9b5',
    'ffd485',
    'ffb954',
    'ff9c2c',
    'ff7c17',
    'f85511',
    'df300f',
    'c01c0e',
    '99201b',
    '7b111e',
  ]
  for (let n = 10; n >= 0; n--)
    for (let y = 2; y < 48; y++)
      for (let x = 0; x < w; x++) {
        if (!at(x, y)) continue
        const u = Math.round(x + (w / 2 - x) * n * 0.004)
        if (n === 10 || n === 0) g.rect('140d1a', u - 2, y + n - 2, 5, 5)
        if (n === 0) continue
        const depth = at(x - 1, y) ? '51131c' : 'a63219'
        g.dot(n >= 9 ? '1c101e' : n === 8 ? '671722' : depth, u, y + n)
      }
  for (let y = 0; y < 48; y++)
    for (let x = 1; x < w; x++) {
      if (!at(x, y)) continue
      const t = (y - 4) / 41
      const i = Math.max(0, Math.floor(t * 8 + (rand() + rand() - 0.88) * 0.69))
      let color = colors[i]
      if (rand() < 0.027) color = colors[Math.min(i + 2, 10)]
      if (!at(x, y - 2) || !at(x - 2, y)) color = colors[Math.max(0, i - 3)]
      if (!at(x, y + 2) || !at(x + 2, y)) color = colors[Math.min(10, i + 2)]
      if (!at(x, y - 1) || !at(x - 1, y)) color = y < 25 ? 'fffbdd' : 'ffaf46'
      if (!at(x, y + 1) || !at(x + 1, y)) color = '982324'
      g.dot(color, x, y)
    }
  // Desconchones.
  for (let i = 0; i < 80; i++) {
    const x = 2 + Math.floor(rand() * (w - 5)),
      y = 5 + Math.floor(rand() * 39)
    if (!at(x, y) || !at(x - 1, y) || !at(x + 1, y)) continue
    for (let j = 0; j < rand() * 3; j++)
      if (at(x + j, y - j)) {
        g.dot(y > 23 ? 'a52419' : 'd17132', x + j, y - j)
        if (at(x + j, y - j + 1)) g.dot(y > 23 ? 'ffb137' : 'fff5c3', x + j, y - j + 1)
      }
  }
  return g
}
