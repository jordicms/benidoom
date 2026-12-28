import { pixels } from './pixels.mjs'

const ink = '140f1b',
  pit = '331634',
  deep = '234142',
  shadow = '3b6940',
  green = '8bbb35',
  lime = 'd7f156',
  red = 'd62431',
  cherry = '8b1434',
  orange = 'ff5b29',
  glint = 'ffb436',
  cream = 'ffe4a3',
  white = 'fffad7',
  sea = '124684',
  blue = '198bc4',
  cyan = '4de4fc',
  metal = '98a2b3'

// El patinete se inclina con el impulso del pie. En el ataque los
// trasgos cargan contra el corazón y levantan la rueda de delante.
export function imp(frame) {
  const g = pixels(112, 112)
  const { poly, line, dot, rect, oval, both, group } = g
  const charge = frame === 4,
    attack = frame === 5,
    hit = frame === 6
  const stride = [0, 1, 0, -1, 0, 1, -1][frame]
  const x = 53 + stride * 2 + (attack ? 5 : 0),
    y = [35, 32, 34, 36, 39, 29, 30][frame]
  const ax = 65 + stride * 5,
    ay = attack ? 83 : 99
  // Cola con aguijón, detrás de la mochila.
  const wave = 5 * stride
  line(ink, x - 17, 75, 18, 81, 6)
  line(ink, 18, 81, 7, 67 + wave, 6)
  line(shadow, x - 15, 75, 19, 81, 4)
  line(green, 19, 81, 8, 66 + wave, 4)
  line(lime, 19, 80, 10, 66 + wave)
  poly(ink, 6, 71 + wave, 7, 52 + wave, 21, 65 + wave, 13, 64 + wave)
  poly(green, 8, 66 + wave, 8, 56 + wave, 17, 64 + wave, 11, 62 + wave)
  line(lime, 8, 58 + wave, 13, 62 + wave)
  // Tabla y ruedas.
  for (const [u, v] of [
    [35, 99],
    [ax, ay],
  ]) {
    oval(ink, u, v, 7, 9)
    oval('453854', u, v, 5, 7)
    rect(metal, u - 3, v - 6, 5, 2)
    oval(ink, u + 1, v, 3, 6)
    oval(orange, u + 1, v, 2, 4)
    rect(cream, u + 1, v - 2, 1, 4)
  }
  line(ink, 32, 92, ax, ay - 7, 7)
  line(cherry, 34, 92, ax, ay - 7, 5)
  line(orange, 33, 92, ax, ay - 7, 3)
  line(cream, 36, 92, ax, ay - 7)
  both(x, y, (s) => {
    // Mochila, cuerpo y zapatillas.
    poly(ink, 2, 7, 23, 4, 34, 12, 30, 34, 16, 43, 0, 37)
    poly(sea, 15, 9, 24, 7, 32, 14, 28, 33, 13, 36)
    line(blue, 24, 9, 29, 14, 3)
    line(cyan, 31, 17, 29, 28, 2)
    line(ink, 22, 14, 32, 17, 2)
    line(cyan, 23, 14, 31, 16)
    rect(glint, 27, 18, 3, 4)
    rect(cream, 28, 18, 1, 2)
    line(blue, 24, 29, 29, 25, 2)
    poly(ink, 0, 31, 15, 28, 18, 42, 8, 53, 0, 48)
    poly('3d3155', 2, 33, 14, 31, 15, 41, 7, 49, 1, 43)
    line('896396', 6, 35, 13, 36, 2)
    const foot = s < 0 ? 6 : 23 + stride * 7
    const floor = s < 0 ? 90 - y : 97 - y - (stride + 1) * 4
    line(ink, 8, 41, foot, floor - 7, 8)
    line(green, 9, 41, foot + 1, floor - 8, 5)
    line(white, foot, floor - 10, foot, floor - 5, 6)
    group(foot, floor, 1, () => {
      poly(ink, -4, -9, 4, -10, 8, -7, 14, -5, 15, 1, -6, 1)
      poly(red, -3, -8, 3, -8, 7, -5, 12, -4, 12, 0, -4, 0)
      line(orange, 0, -7, 9, -4, 2)
      line(white, -4, -1, 13, -1, 2)
      line(cream, 4, -8, 1, -5)
      line(cream, 7, -6, 5, -4)
    })
    poly(ink, 0, 7, 19, 14, 15, 35, 0, 40)
    poly(red, 0, 8, 17, 14, 13, 34, 0, 37)
    line(orange, 1, 35, 13, 32, 2)
    line(white, 4, 27, 15, 26, 2)
    line(sea, 15, 15, 10, 33, 5)
    line(blue, 15, 15, 10, 33, 3)
    line(cyan, 16, 16, 11, 32)
  })
  // Orejas y cuernos asoman por los dos lados de la gorra.
  both(x, y, () => {
    poly(ink, 15, -9, 44, -15, 38, -2, 31, 6, 14, 10)
    poly(shadow, 17, -8, 41, -13, 36, -2, 30, 5, 18, 7)
    poly('c15b38', 22, -5, 38, -11, 28, 2, 19, 5)
    line(lime, 20, -7, 40, -13, 2)
    line(deep, 24, -2, 31, -6, 2)
    poly(ink, 7, -13, 14, -19, 23, -22, 27, -29, 30, -21, 29, -15, 21, -7)
    poly('ad5736', 11, -13, 17, -18, 24, -21, 27, -26, 28, -19, 26, -15, 20, -9)
    poly(cream, 15, -16, 24, -21, 27, -26, 27, -21, 20, -14)
    line(white, 21, -19, 26, -22)
    line('7d3139', 20, -17, 24, -12)
    poly(ink, 0, -18, 14, -17, 24, -9, 23, 6, 15, 18, 10, 24, 0, 26)
    poly(shadow, 0, -16, 14, -15, 22, -9, 21, 5, 11, 17, 0, 20)
    poly(green, 0, -13, 15, -14, 21, -7, 18, 5, 0, 12)
    poly(lime, 1, -8, 16, -12, 18, -7, 8, 0, 2, 0)
    poly('5a2653', 1, -1, 8, 1, 19, -4, 14, 6, 5, 7)
    poly(ink, 1, -5, 7, -5, 21, -10, 18, -1, 13, 4, 6, 5, 1, 2)
    poly('fc4020', 3, -3, 17, -7, 15, -1, 11, 2, 5, 2)
    poly('ffdd32', 4, -2, 16, -5, 12, 0, 7, 1)
    if (!hit) rect(ink, 9, -3, 2, 4)
    dot(white, 11, -3)
    line(lime, 16, 6, 20, 2, 2)
    // Mueca de dientes desiguales.
    poly(ink, 0, 9, 6, 8, 19, 4, 16, 13, 9, 20, 0, 21)
    poly(shadow, 0, 21, 10, 19, 17, 12, 12, 21, 0, 24)
    line(lime, 2, 22, 10, 20)
    for (let i = 0; i < 4; i++) {
      const u = i * 4,
        v = 10 - Math.round(i * 1.1)
      poly(cream, u, v, u + 4, v - 1, u + 2, v + (i === 3 ? 7 : 4))
      line(white, u, v, u + 3, v)
    }
    poly(white, 6, 18, 9, 13, 10, 17)
    poly(white, 11, 15, 13, 12, 14, 13)
    poly(deep, 0, 1, 6, 6, 0, 8)
    dot(ink, 2, 6)
  })
  group(x, y, 1, () => {
    const tongue = charge ? 3 : attack ? 9 : stride
    poly(ink, -6, 18, -4, 15, 4, 14, 8, 19, 10, 27 + tongue, 6, 31 + tongue, 1, 30 + tongue, 0, 22)
    poly('fa3761', -4, 17, 2, 15, 6, 17, 8, 27 + tongue, 5, 29 + tongue, 2, 28 + tongue, 2, 21)
    line('ff9d91', 2, 16, 5, 19, 2)
    line(cherry, 1, 18, 4, 25 + tongue)
    // Visera hacia atrás, parche y cierre regulable.
    poly(ink, -23, -10, -20, -19, -11, -26, 6, -27, 18, -22, 22, -16, 39, -12, 40, -9, 17, -9, -5, -11)
    poly(cherry, -20, -12, -18, -19, -10, -24, 5, -25, 17, -21, 21, -14, 37, -12, 36, -11, 17, -11, -3, -13)
    poly(red, -19, -13, -16, -20, -7, -24, 7, -24, 17, -18, 19, -14, -2, -15)
    poly(orange, -18, -16, -12, -23, 4, -24, -4, -21, -8, -16)
    rect(ink, -4, -21, 12, 7)
    rect('747695', -3, -17, 12, 2)
    rect(cream, -16, -20, 4, 6)
    rect('ff9941', -17, -18, 6, 2)
    rect(red, 0, -27, 5, 2)
    line(glint, 19, -14, 36, -12)
  })
  // Manillar y manos.
  const bx = 59 + stride * 4,
    by = y + (attack ? 22 : 34)
  line(ink, bx - 2, by, ax - 2, ay - 4, 6)
  line(metal, bx, by, ax, ay - 4, 3)
  line(white, bx, by, ax, ay - 4)
  line(ink, bx - 22, by, bx + 21, by - 4, 5)
  line(metal, bx - 22, by + 1, bx + 21, by - 3, 2)
  line(white, bx - 21, by + 1, bx + 20, by - 3)
  for (const s of [-1, 1]) {
    const a = bx + s * 18,
      b = by - s * 2
    line(ink, x + s * 18, y + 18, a - 3, b - 3, 9)
    line(green, x + s * 18 + 2, y + 20, a - 1, b - 2, 6)
    line(lime, x + s * 18 + 2, y + 19, a - 2, b - 2, 2)
    oval(ink, a, b, 7, 6)
    oval(shadow, a, b, 6, 5)
    for (let i = -1; i <= 1; i++) {
      rect(green, a + i * 3 - 1, b - 4, 2, 6)
      rect(lime, a + i * 3 - 1, b - 4, 2, 2)
      line(cream, a + i * 3 - 1, b + 2, a + i * 3, b + 4)
    }
    rect(red, a + s * 8 - 2, b - 2, 4, 6)
    rect(orange, a + s * 8 - 2, b - 2, 4, 2)
  }
  oval(ink, bx + 1, by, 6, 6)
  oval(red, bx + 1, by, 4)
  oval(cream, bx, by - 1, 2)
  g.outline(ink)
  return g
}
