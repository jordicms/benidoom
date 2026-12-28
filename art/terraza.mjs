import { pixels } from './pixels.mjs'
import { pint } from './plaza.mjs'

const ink = '140f1b',
  pit = '39162a',
  hair = '27192b',
  shine = '573348',
  cream = 'ffda93',
  white = 'fff6ce',
  brass = 'a45025',
  amber = 'fa8a19',
  gold = 'ffca33',
  lemon = 'fff178',
  charcoal = '29223a',
  denim = '333458',
  blue = '515985',
  steel = '8b95ad',
  smoke = 'c8c0b9',
  plum = '41203d',
  brick = '911d31',
  red = 'cc3026',
  hot = 'fc5724',
  rim = 'ff9b45',
  scar = '632135',
  tan = 'ae432d',
  skin = 'e3723c',
  peach = 'ffa84f',
  light = 'ffd98c',
  teal = '145269',
  cyan = '188e9e',
  surf = '4ed6c4'

// Pantalón vaquero y botas para el jefe. Pantalón corto, calcetines
// deportivos y sandalias para los clientes de la terraza.
function legs(g, x, y, step, big) {
  const { poly, line, rect, both, group, oval } = g
  both(x, y, (s) => {
    const foot = (big ? 23 : 18) + step * s * 3,
      base = 106 - y - Math.max(0, step * s * 5)
    poly(ink, 0, 45, 24, 44, 28, 58, foot + 7, base - 3, foot - 9, base - 5, 6, 66, 0, 65)
    if (big) {
      poly(charcoal, 0, 50, 22, 47, 26, 58, foot + 5, base - 11, foot - 7, base - 6, 9, 65, 0, 63)
      poly(denim, 5, 50, 22, 49, 26, 58, 19, 66, 13, 71, 13, 62)
      poly(blue, 9, 56, 22, 53, 24, 58, 17, 60, 21, 62, 13, 63)
      line(steel, 16, 56, 21, 54)
      line(blue, 15, 67, 22, 65)
      line(ink, 6, 57, 11, 62, 2)
      group(foot, base, 1, () => {
        poly(ink, -10, -14, 8, -17, 9, -7, 15, -5, 18, 0, 17, 2, -11, 2)
        poly('582834', -8, -12, 6, -14, 8, -6, 14, -4, 16, -1, -9, -1)
        poly('90412e', -4, -10, 5, -12, 6, -7, 2, -6, -2, -4)
        line('d67739', -1, -9, 4, -10, 2)
        poly(ink, -3, -5, 7, -8, 15, -5, 17, 0, -6, 0)
        poly(denim, -2, -4, 7, -6, 13, -4, 15, -2, -4, -1)
        line(steel, 0, -4, 8, -5, 2)
        rect(cream, 6, -5, 3, 1)
        line(blue, -9, 0, 16, 0)
        line(ink, -9, -13, 7, -16, 3)
        line(brass, -8, -12, 7, -15, 2)
        rect(gold, -3, -13, 5, 2)
      })
    } else {
      line(red, foot - 5, 62, foot - 4, base - 6, 10)
      line(hot, foot, 63, foot, base - 12, 4)
      rect(smoke, foot - 5, base - 14, 12, 10)
      rect(white, foot, base - 14, 6, 9)
      rect(cyan, foot - 5, base - 13, 12, 2)
      poly(ink, 0, 47, 24, 44, 27, 64, 10, 69, 4, 62, 0, 62)
      poly('8d5140', 0, 48, 22, 49, 25, 62, 11, 67, 5, 60, 0, 60)
      poly('c8874c', 7, 52, 22, 51, 24, 62, 11, 64)
      line(cream, 10, 64, 24, 61, 2)
      line('ac5c38', 14, 54, 10, 57)
      line(ink, 17, 57, 22, 56, 2)
      group(foot, base, 1, () => {
        poly(ink, -8, -8, 7, -10, 15, -5, 16, 1, -9, 1)
        poly('ac4e2d', -7, -7, 5, -8, 12, -4, 14, -1, -7, -1)
        line(cream, 2, -7, 10, -4, 3)
        oval(white, 10, -3, 4, 2)
        line(ink, -4, -2, 2, -9, 3)
        line(ink, 3, -2, 8, -6, 2)
        rect(ink, -8, 0, 23, 2)
      })
    }
  })
}

function chain(g, x, y) {
  const { both, rect, line } = g
  both(x, y, () => {
    line(pit, 16, 1, 10, 13, 4)
    line(pit, 11, 12, 0, 18, 4)
    for (let i = 0; i < 8; i++) {
      const u = i < 4 ? i * 3 : i + 8,
        v = i < 4 ? 17 - i * 2 : 10 - (i - 4) * 3
      rect(brass, u, v, 3, 4)
      rect(gold, u, v, 3, 2)
      rect(lemon, u + 1, v, 1, 1)
    }
  })
}

function lifter(g, x, y) {
  const { both, poly, line, rect, oval, dot } = g
  both(x, y, () => {
    poly(ink, 0, 8, 21, 7, 33, 12, 36, 29, 25, 44, 23, 56, 0, 57)
    poly(tan, 0, 9, 22, 9, 34, 14, 28, 34, 0, 29)
    poly(skin, 0, 14, 20, 11, 27, 17, 21, 32, 1, 33)
    poly(peach, 8, 22, 20, 15, 25, 17, 18, 24, 7, 28)
    line(scar, 4, 24, 14, 21, 2)
    // Camiseta de tirantes, pliegues y costuras.
    poly(scar, 0, 31, 11, 28, 18, 21, 19, 10, 26, 10, 25, 24, 30, 37, 22, 55, 0, 53)
    poly('716276', 0, 33, 12, 30, 20, 20, 20, 10, 25, 11, 22, 25, 28, 37, 21, 53, 0, 51)
    poly('c9b9ba', 0, 33, 14, 30, 21, 19, 21, 11, 25, 11, 22, 27, 27, 37, 17, 43, 11, 41, 20, 49, 0, 48)
    poly(white, 0, 34, 12, 32, 20, 26, 25, 35, 18, 39, 2, 39)
    line(white, 21, 12, 21, 23, 2)
    line('876276', 4, 41, 13, 41, 2)
    line('f5ddbd', 10, 44, 18, 46, 2)
    poly(cream, 18, 41, 24, 38, 19, 45)
    line(brick, 0, 33, 10, 31, 2)
    line(red, 11, 31, 18, 23, 2)
    rect(ink, 0, 49, 23, 8)
    line('713234', 10, 51, 22, 50, 3)
    for (const i of [11, 17, 21]) rect(gold, i, 51, 2, 2)
    // Cartuchera de latas.
    for (const i of [17, 23]) {
      rect(ink, i, 44, 7, 13)
      rect(red, i + 1, 45, 5, 11)
      rect(hot, i + 2, 46, 2, 8)
      rect(white, i + 1, 45, 5, 2)
      rect(smoke, i + 1, 54, 5, 1)
      line(cream, i + 2, 52, i + 4, 48)
    }
  })
  chain(g, x, y + 12)
  // Chapa dorada de la hebilla con la B de Benicàssim.
  oval(ink, x, y + 52, 10, 8)
  oval(brass, x, y + 52, 8, 7)
  oval(gold, x, y + 51, 8, 6)
  line(lemon, x - 5, y + 47, x + 4, y + 47, 2)
  rect(pit, x - 3, y + 48, 5, 8)
  rect(pit, x + 1, y + 49, 3, 6)
  rect(gold, x - 1, y + 49, 3, 2)
  rect(amber, x - 1, y + 53, 3, 2)
  dot(gold, x + 3, y + 52)
}

function tourist(g, x, y) {
  const { both, poly, line, rect, oval } = g
  oval(ink, x, y + 34, 30, 24)
  oval(brick, x, y + 34, 28, 22)
  oval(red, x, y + 33, 24, 20)
  oval(hot, x - 1, y + 38, 17, 13)
  oval(rim, x - 3, y + 37, 11, 6)
  line(pit, x - 2, y + 45, x + 2, y + 45, 2)
  line(red, x, y + 47, x + 3, y + 47)
  both(x, y, () => {
    poly(ink, 12, 9, 28, 9, 38, 17, 31, 29, 31, 45, 23, 56, 16, 55, 12, 27)
    poly(teal, 13, 10, 27, 10, 36, 17, 28, 29, 29, 45, 22, 54, 17, 53, 13, 26)
    poly(cyan, 15, 15, 27, 11, 34, 19, 25, 27, 27, 43, 19, 48, 17, 29)
    line(surf, 17, 27, 19, 42)
    for (const [u, v] of [
      [22, 29],
      [26, 18],
      [22, 42],
      [28, 37],
      [20, 51],
    ]) {
      for (const [dx, dy] of [
        [-2, 0],
        [0, 2],
        [2, 0],
        [0, -2],
      ])
        rect(cream, u + dx, v + dy, 2, 2)
      rect(hot, u, v, 2, 2)
      line(surf, u - 2, v + 3, u - 3, v + 5)
    }
    poly(ink, 6, 13, 19, 6, 25, 17, 19, 17, 24, 21, 12, 32)
    poly(surf, 8, 13, 19, 8, 23, 15, 16, 16, 21, 21, 13, 27)
    poly(cyan, 11, 16, 18, 10, 15, 17, 18, 21, 13, 24)
    line(gold, 8, 23, 0, 32)
  })
  oval(gold, x, y + 32, 3)
  oval(brass, x, y + 32, 1)
}

function bigHead(g, x, y, action) {
  const { poly, line, rect, oval, both, dot } = g
  both(x, y, () => {
    poly(ink, 0, -12, 10, -10, 14, -4, 14, 2, 18, 1, 18, 8, 14, 10, 12, 17, 7, 23, 0, 24)
    poly(scar, 0, -10, 10, -9, 13, -3, 13, 4, 17, 3, 15, 8, 12, 10, 10, 17, 6, 21, 0, 22)
    poly(tan, 0, -9, 9, -8, 12, -2, 11, 11, 7, 19, 0, 21)
    poly(skin, 0, -9, 7, -7, 11, -4, 11, 6, 8, 10, 5, 14, 0, 16)
    poly(peach, 0, -6, 9, -4, 9, 0, 2, 4, 0, 9)
    line(light, 14, 4, 16, 3, 2)
    line(peach, 15, 5, 14, 7)
    line(tan, 2, -3, 8, -2)
    line(light, 3, -4, 9, -3)
    // Patillas con canas y cejas cerradas.
    poly(hair, 9, -6, 14, -4, 13, 9, 10, 11, 11, 3)
    line(steel, 11, -3, 13, 2)
    poly(scar, 0, 2, 10, -1, 9, 7, 6, 10, 1, 7)
    poly(ink, 1, 2, 11, 0, 8, 6, 2, 7)
    poly('ff4116', 2, 3, 10, 1, 7, 5, 3, 6)
    if (action !== 'hit') line(lemon, 3, 4, 8, 3, 2)
    dot(white, 6, 3)
    poly(ink, 0, 2, 6, -1, 12, -1, 8, 2, 2, 4, 0, 4)
    line(light, 7, 7, 10, 5, 2)
    line(skin, 8, 9, 11, 7)
    line(ink, 5, 10, 10, 13, 2)
    for (let i = 0; i < 5; i++) dot(scar, 3 + i * 2, 16 - (i % 2))
  })
  // Tupé y bigote.
  poly(
    ink,
    x - 14,
    y - 4,
    x - 16,
    y - 10,
    x - 12,
    y - 10,
    x - 14,
    y - 15,
    x - 5,
    y - 14,
    x - 1,
    y - 17,
    x + 5,
    y - 15,
    x + 11,
    y - 16,
    x + 9,
    y - 12,
    x + 16,
    y - 13,
    x + 13,
    y - 4,
    x + 6,
    y - 7,
    x,
    y - 6,
    x - 8,
    y - 7
  )
  line(shine, x - 10, y - 12, x - 4, y - 8, 3)
  line('875554', x - 11, y - 12, x - 7, y - 11)
  line(shine, x, y - 14, x, y - 10, 2)
  line(shine, x + 6, y - 10, x + 12, y - 11, 2)
  oval(pit, x, y + 14, 9, 5)
  if (action !== 'drink') {
    rect(cream, x - 6, y + 12, 13, 3)
    rect(ink, x - 3, y + 12, 1, 2)
    line(white, x - 4, y + 12, x + 5, y + 12)
    if (action === 'attack') line(hot, x - 3, y + 17, x + 2, y + 17, 2)
    else line(skin, x - 5, y + 16, x + 4, y + 16)
  }
  both(x, y, () => {
    poly(ink, 0, 9, 5, 8, 10, 11, 14, 10, 12, 14, 9, 17, 7, 13, 0, 12)
    line(shine, 3, 9, 10, 12)
    poly(scar, 0, 3, 5, 8, 4, 11, 0, 10)
    poly(peach, 0, 4, 4, 8, 0, 9)
    dot(light, 1, 7)
    line(shine, 0, 20, 6, 18, 2)
    rect(hair, 0, 21, 6, 2)
    rect(hair, 0, 23, 4, 2)
  })
}

function papaHead(g, x, y, action) {
  const { poly, rect, line, both, dot } = g
  both(x, y, () => {
    poly(ink, 8, -7, 20, -7, 25, -12, 24, -20, 31, -12, 30, -5, 24, 2, 12, 5)
    poly('ab543a', 11, -5, 22, -6, 27, -10, 26, -16, 29, -11, 28, -5, 22, 1, 12, 3)
    poly(cream, 13, -5, 23, -6, 27, -10, 26, -16, 29, -10, 25, -5, 13, 0)
    line(white, 16, -5, 24, -6, 2)
    line(brass, 21, -4, 23, 0)
    poly(ink, 0, -13, 9, -12, 16, -6, 17, 0, 24, 1, 17, 8, 13, 14, 5, 20, 0, 21)
    poly(brick, 0, -12, 8, -11, 15, -5, 16, 2, 22, 2, 14, 8, 10, 14, 0, 18)
    poly(red, 0, -10, 9, -10, 14, -4, 11, 10, 6, 15, 0, 14)
    poly(hot, 0, -10, 6, -10, 11, -6, 12, 5, 0, 10)
    line(rim, 2, -9, 7, -8, 2)
    line(rim, 7, 8, 12, 5, 2)
    line(scar, 0, -4, 5, -2)
    line(ink, 2, -11, 5, -15, 2)
    line(ink, 2, -12, 1, -17, 2)
    // Gafas de espejo con el reflejo del eclipse.
    poly(ink, 0, -1, 17, -4, 16, -1, 13, 1, 11, 6, 4, 6, 1, 3)
    poly('72173a', 2, 0, 13, -2, 10, 5, 4, 5)
    poly('f15313', 3, 1, 12, -1, 10, 2, 6, 4)
    line(lemon, 4, 1, 11, 0)
    line(white, 9, 0, 10, 0)
    poly(ink, 0, 8, 9, 8, 14, 12, 10, 17, 4, 20, 0, 20)
    poly(shine, 0, 17, 7, 17, 4, 20, 0, 21)
    poly(cream, 7, 15, 13, 8, 11, 15)
    line(white, 10, 12, 12, 9)
    poly(brick, 0, 4, 5, 7, 4, 10, 0, 10)
    poly(rim, 0, 4, 3, 7, 0, 8)
    dot(pit, 2, 8)
  })
  if (action !== 'drink') {
    rect(cream, x - 5, y + 12, 11, 2)
    rect(ink, x, y + 12, 1, 2)
    line(red, x - 3, y + 16, x + 2, y + 16)
  }
}

// El codo, los nudillos y el asa siguen trayectorias distintas.
// El puño izquierdo se abre hacia la cámara al soltar la jarra.
function arm(g, x, y, s, big, action, pose, walk) {
  const { group, line, rect, oval, poly, dot } = g
  const [sh, mid, base, hi, edge] = big ? [scar, tan, skin, peach, light] : [plum, brick, red, hot, rim]
  group(x, y, s, () => {
    const serving = s < 0
    const charge = serving && action === 'charge',
      fire = serving && action === 'attack'
    const drinking = action === 'drink' && serving
    const hold = big || serving
    const [u, v, a] = drinking
      ? [
          [30, 28, -0.41],
          [20, 23, -0.86],
          [14, 17, -1.23],
          [13, 13, -1.51],
        ][pose]
      : charge
        ? [33, 2, -0.35]
        : fire
          ? [21, 24, 0]
          : [33, 37 + walk * 4 * s + (big && s > 0 ? 6 : 0), -0.099]
    const ex = 40,
      ey = charge ? 25 : drinking ? 32 - pose * 2 : fire ? 28 : 40 + walk * 2 * s
    const px = fire ? 23 : hold ? Math.round(u + 10 * Math.cos(a) - 6 * Math.sin(a)) : 40
    const py = fire ? 28 : hold ? Math.round(v + 10 * Math.sin(a) + 6 * Math.cos(a)) : 49 + walk * s * 4
    const bicep = big ? 12 : 9
    oval(ink, ex - 2, Math.round((ey + 26) / 2), bicep, bicep + 2)
    oval(ink, ex, ey, bicep, bicep - 1)
    oval(ink, 34, 25, bicep + 2, bicep + 4)
    oval(sh, ex - 2, Math.round((ey + 26) / 2), bicep - 2, bicep + 1)
    oval(mid, ex - 1, ey - 1, bicep - 2, bicep - 2)
    oval(mid, 34, 24, bicep, bicep + 1)
    oval(base, 35, 22, bicep - 2, bicep - 2)
    poly(hi, 26, 17, 31, 11, 40, 13, 44, 21, 39, 17, 34, 17, 29, 21)
    line(edge, 31, 12, 39, 14, 2)
    line(sh, 27, 30, 35, 29, 2)
    oval(base, 38, 31, bicep - 4, bicep - 6)
    line(hi, 38, 28, 44, 31, 2)
    if (big) {
      oval(ink, 33, 19, 14, 13)
      oval(sh, 33, 19, 12, 12)
      oval(mid, 34, 18, 11, 10)
      oval(base, 35, 16, 10, 8)
      poly(hi, 25, 15, 29, 9, 38, 9, 43, 13, 39, 12, 33, 14, 27, 19)
      line(edge, 31, 9, 37, 9, 2)
      line(hi, 41, 12, 44, 17, 2)
      line(mid, 31, 18, 28, 21, 2)
      line(hi, 36, 26, 43, 22, 2)
      line(edge, 41, 25, 44, 23)
      line(scar, 26, 29, 28, 25)
      // Tatuaje, cortes de luz en el bíceps y remaches.
      if (s > 0) {
        oval(pit, 36, 21, 5, 4)
        rect(pit, 33, 23, 7, 4)
        rect(hi, 33, 20, 2, 2)
        rect(hi, 38, 20, 2, 2)
        rect(base, 36, 23, 1, 3)
        dot(base, 38, 25)
      } else {
        poly(pit, 29, 17, 39, 17, 35, 20, 41, 20, 31, 27, 34, 22, 29, 22)
        line(amber, 32, 18, 35, 18)
      }
    } else {
      poly(ink, 24, 12, 32, 11, 41, 16, 45, 24, 30, 30, 27, 24)
      poly(teal, 25, 13, 32, 12, 40, 17, 43, 23, 31, 28, 25, 21)
      poly(cyan, 27, 13, 33, 13, 40, 18, 42, 22, 30, 25)
      line(surf, 31, 26, 42, 21)
      for (const [a, b] of [
        [35, 19],
        [30, 16],
      ]) {
        rect(white, a - 2, b - 1, 6, 2)
        rect(cream, a, b - 3, 2, 6)
        rect(amber, a, b - 1, 2, 2)
      }
    }
    const w = big ? 10 : 8
    for (const [col, r, offset] of [
      [ink, w + 1, 0],
      [sh, w, 0],
      [mid, w - 2, 0],
      [base, w - 4, -2],
      [hi, w - 7, -3],
    ]) {
      for (let j = 0; j <= 8; j++) {
        const k = j / 8
        oval(col, ex + (px - ex) * k + offset, ey + (py - ey) * k + offset, r, r)
      }
    }
    if (charge || drinking) {
      line(sh, ex + 3, ey + 4, ex + 5, ey - 2, 2)
      line(hi, ex - 5, ey - 4, ex - 2, ey + 2, 2)
      line(edge, ex - 7, ey - 3, ex - 6, ey)
    }
    // Muñequera.
    const wx = Math.round(ex * 0.4 + px * 0.6),
      wy = Math.round(ey * 0.4 + py * 0.6)
    oval(ink, wx, wy, w + 1, w - 1)
    oval(charcoal, wx, wy, w, w - 3)
    line(steel, wx - 5, wy - 3, wx + 5, wy - 3, 2)
    for (let j = -1; j <= 1; j++) rect(j === 0 ? cream : gold, wx + j * 6 - 1, wy - 2, 3, 3)
    if (fire) {
      oval(ink, px, py, 12, 11)
      oval(mid, px, py, 11, 9)
      oval(base, px - 2, py, 8, 7)
      for (let j = 0; j < 4; j++) {
        const k = px + j * 6 - 9
        const reach = py - 16 + Math.abs(j - 2) * 2
        line(ink, k - 3, py - 6, k - 4 + j, reach, 7)
        line(hi, k - 2, py - 5, k - 3 + j, reach + 2, 4)
        line(edge, k - 2 + j, reach + 2, k - 1 + j, reach + 2, 2)
      }
      line(hi, px - 7, py + 5, px - 14, py - 3, 4)
      for (let j = 0; j < 13; j++) oval(j % 2 ? white : gold, px - 13 + j * 3, py - 7 - ((j * 5) % 17), j % 3 === 0 ? 2 : 1)
      return
    }
    if (hold) pint(g, u, v, a)
    const r = big ? 8 : 7
    oval(ink, px, py, r, r + 1)
    oval(sh, px, py, r - 1, r)
    for (let i = 0; i < 4; i++) {
      const tx = px - 6 + (i % 3 === 0 ? 2 : 0),
        ty = py - 7 + 4 * i
      rect(ink, tx - 1, ty - 1, 11, 5)
      rect(mid, tx, ty, 10, 3)
      rect(base, tx, ty, 7, 3)
      rect(hi, tx, ty, 5, 2)
      dot(edge, tx + 1, ty)
    }
    if (!hold) {
      line(ink, px - 8, py - 6, px - 7, py + 1, 5)
      line(hi, px - 7, py - 5, px - 6, py + 1, 3)
    }
    if (charge || drinking) {
      for (let i = 0; i < 6; i++) {
        const dx = (i * 17) % 24
        oval(i % 2 ? gold : white, u + dx - 10, v - 15 + ((i * 7) % 5), 1)
      }
    }
  })
}

export function patron(frame, big = false, pose = -1) {
  const g = pixels(112, 112)
  const action = pose >= 0 ? 'drink' : frame === 4 ? 'charge' : frame === 5 ? 'attack' : frame === 6 ? 'hit' : 'walk'
  const step = [0, 1, 0, -1, 0, -1, 0][frame]
  const x = 56 + step + (frame === 6 ? 2 : 0)
  const y = (big ? 20 : 22) + [0, -1, 1, -1, 3, 2, -1][frame]
  legs(g, x, y, step, big)
  if (big) lifter(g, x, y)
  else tourist(g, x, y)
  const hx = x + (frame === 6 ? 3 : frame === 4 ? 2 : frame === 5 ? -2 : 0)
  const hy = y + (pose > 1 ? -2 : frame === 6 ? -1 : 0)
  if (big) bigHead(g, hx, hy, action)
  else papaHead(g, hx, hy, action)
  arm(g, x, y, 1, big, action, pose, step)
  arm(g, x, y, -1, big, action, pose, step)
  g.outline(ink)
  return g
}
