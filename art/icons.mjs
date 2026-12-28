import { pixels } from './pixels.mjs'
import { random } from '../src/level.js'

const k = '110f1b',
  violet = '302133',
  burgundy = '5d2430',
  dark = '8c422d',
  tan = 'c26839'
const peach = 'e79454',
  sun = 'ffc87e',
  milk = 'fff0cc',
  rust = 'b42420',
  red = 'ff481b',
  amber = 'ff961c'
const chrome = '9296a7',
  grey = '484555',
  ink = '241621',
  ice = '60f9eb'

// Mara, la última vigilante. Mirada, mueca y heridas independientes de la salud.
export function face(frame, damage) {
  const g = pixels(48, 48)
  const { poly, line, rect, both, dot } = g
  const glance = [0, -1, 1, 0, 0, 0][frame]
  const angry = frame === 3,
    hit = frame === 4,
    dead = frame === 5
  poly(k, 0, 42, 12, 35, 34, 35, 47, 40, 47, 48, 0, 48)
  both(24, 0, () => {
    poly('224455', 5, 46, 16, 36, 22, 40, 24, 48, 9, 48)
    poly('418a90', 12, 42, 18, 38, 23, 42, 23, 44, 17, 42, 14, 46)
    line(ice, 16, 40, 19, 40)
    poly(k, 0, 1, 11, 3, 16, 8, 18, 16, 17, 29, 14, 36, 8, 44, 2, 47, 0, 47)
    poly(dark, 0, 7, 10, 8, 15, 13, 14, 26, 13, 35, 7, 42, 0, 44)
    poly(tan, 0, 9, 11, 10, 12, 17, 11, 28, 12, 33, 6, 40, 0, 43)
    poly(peach, 0, 10, 10, 13, 9, 22, 11, 28, 10, 32, 5, 39, 0, 40)
    poly(sun, 2, 12, 8, 14, 6, 19, 0, 22)
    poly(burgundy, 0, 22, 11, 20, 13, 24, 7, 28, 3, 29)
    poly(tan, 4, 29, 10, 26, 12, 28, 9, 32, 5, 34)
    line(sun, 5, 29, 10, 27)
    poly(k, 3, 22, 9, 21, 10, 25, 4, 27)
    if (!hit && !dead) {
      poly(milk, 3, 23, 9, 22, 8, 25, 4, 25)
      rect(k, 6, 22, 2, 3)
    }
    poly(k, 0, 23, 5, 19, 13, 18, 11, 21, 7, 21, 2, 24)
    poly(dark, 2, 28, 4, 31, 2, 33, 0, 32)
    rect(k, 1, 31, 2, 1)
    poly(burgundy, 9, 30, 7, 33, 8, 37, 11, 35, 12, 30, 13, 33, 11, 39, 6, 44, 0, 46, 0, 43, 6, 40)
    line(dark, 7, 33, 9, 30)
    poly(k, 0, 38, 7, 37, 6, 40, 0, 42)
    poly(tan, 0, 39, 5, 38, 4, 41, 0, 42)
    line(peach, 0, 40, 3, 40)
    // Auriculares y cinta.
    poly(k, 13, 16, 17, 14, 19, 20, 19, 28, 16, 32, 12, 31)
    rect(grey, 14, 19, 4, 10)
    rect(chrome, 15, 19, 3, 2)
    rect(k, 15, 23, 3, 5)
    rect(ice, 16, 24, 1, 3)
    poly(ink, 0, 0, 10, 1, 13, 4, 17, 5, 17, 12, 14, 17, 10, 10, 1, 14, 0, 11)
    poly(burgundy, 0, 3, 9, 3, 14, 6, 15, 12, 11, 9, 8, 6, 2, 8)
    poly(violet, 0, 4, 6, 3, 2, 8, 10, 6, 14, 11, 0, 12)
    poly(rust, 0, 14, 16, 11, 16, 17, 0, 18)
    poly(red, 0, 14, 13, 12, 10, 15, 1, 16)
    line(amber, 1, 14, 7, 13)
  })
  if (!dead && !hit)
    for (const x of [17, 29]) {
      rect(milk, x, 23, 2, 2)
      rect(k, x + glance, 22, 2, 3)
    }
  poly(ink, 8, 12, 5, 7, 13, 8, 15, 2, 24, 1, 33, 4, 21, 8, 14, 12)
  line('70403c', 13, 8, 19, 5, 2)
  poly(k, 17, 9, 25, 8, 19, 13, 28, 12, 27, 17, 31, 12, 37, 13, 36, 8, 28, 6)
  poly('623336', 24, 8, 29, 6, 35, 10, 29, 9, 26, 10)
  line(sun, 23, 25, 22, 30)
  rect(peach, 22, 30, 3, 1)
  poly(k, 16, 35, 21, 33, 28, 33, 31, 35, 28, 38, 18, 37)
  if (hit || angry || dead) {
    rect(k, 18, 35, 11, 4)
    rect(milk, 19, 34, 9, 2)
    if (angry) rect(sun, 19, 37, 8, 1)
    if (hit) rect(rust, 21, 38, 5, 1)
  } else {
    line(tan, 19, 36, 26, 36)
    line(milk, 26, 35, 29, 34)
  }
  line(dark, 14, 25, 16, 20)
  line(sun, 15, 29, 18, 27)
  if (damage > 0) {
    line(rust, 28, 16, 35, 20, 2)
    line('701428', 31, 20, 35, 26)
    rect(rust, 33, 28, 2, 4)
    rect(burgundy, 32, 30, 1, 4)
    line(rust, 14, 29, 18, 31)
  }
  if (damage > 1 || dead) {
    poly('781224', 11, 17, 18, 18, 14, 21, 16, 29, 13, 27)
    line(rust, 20, 30, 22, 35, 2)
    rect(rust, 19, 37, 2, 6)
    rect(burgundy, 17, 39, 2, 3)
    dot(red, 31, 18)
  }
  return g
}

export function pickup(id) {
  const g = pixels(48, 40)
  const { poly, rect, line, both, oval } = g
  if (id === 0) {
    rect(k, 15, 6, 18, 11)
    rect(chrome, 17, 7, 14, 6)
    rect(k, 19, 10, 10, 4)
    rect(k, 4, 12, 40, 24)
    rect('b2c2bf', 6, 13, 36, 19)
    rect('fff4cd', 7, 13, 33, 4)
    rect('6c7277', 6, 30, 36, 4)
    rect('465260', 6, 22, 36, 2)
    both(24, 0, () => {
      rect(k, 12, 13, 3, 18)
      rect(chrome, 12, 17, 3, 8)
      rect(milk, 12, 17, 3, 1)
    })
    rect(milk, 15, 14, 18, 16)
    rect('d82525', 21, 15, 6, 14)
    rect('d82525', 17, 19, 14, 6)
  } else if (id === 1) {
    rect(k, 5, 16, 38, 20)
    rect('38464a', 6, 17, 36, 17)
    rect('737647', 8, 20, 32, 11)
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 8,
        y = i % 2 ? 7 : 4
      rect(k, x - 1, y, 9, 18)
      rect(rust, x, y + 1, 7, 14)
      rect(red, x + 1, y + 1, 3, 14)
      rect(amber, x, y + 1, 7, 4)
      rect('fff380', x + 2, y, 3, 4)
      line('ff9d59', x + 1, y + 6, x + 1, y + 10)
    }
    rect('b59250', 6, 19, 36, 3)
    rect(k, 8, 24, 32, 7)
    for (let i = 0; i < 5; i++) line('f6c554', 10 + 6 * i, 28, 13 + 6 * i, 25, 2)
  } else {
    both(24, 0, () => {
      poly(k, 0, 7, 7, 5, 12, 9, 22, 6, 20, 17, 16, 20, 14, 31, 0, 37)
      poly('366981', 0, 10, 6, 9, 11, 11, 20, 8, 17, 17, 14, 18, 12, 29, 0, 35)
      poly(ice, 1, 13, 16, 11, 13, 17, 10, 26, 1, 31)
      poly('237388', 1, 16, 12, 14, 9, 19, 7, 25, 1, 28)
      line(milk, 2, 13, 11, 12)
      rect(ice, 0, 18, 5, 4)
    })
    oval(milk, 23, 19, 2)
  }
  g.outline(k)
  return g
}

export function rift(frame) {
  const g = pixels(100, 114)
  const { both, poly, line, oval, dot } = g
  const rand = random(8 + frame),
    phase = (frame * Math.PI) / 4
  // Hendidura incandescente y fragmentos en órbita.
  for (let i = 0; i < 24; i++) {
    const a = phase + i * 0.2618,
      x = 50 + 38 * Math.cos(a),
      y = 56 + 51 * Math.sin(a)
    line(i % 3 ? amber : 'ffe56b', x, y, x + Math.sin(a) * 3, y - Math.cos(a) * 4, 2)
    if (i % 3 === 0) oval(milk, x, y, 1)
  }
  for (const [w, h, c] of [
    [32, 46, '661428'],
    [29, 43, 'ee2116'],
    [26, 41, red],
    [24, 39, amber],
    [22, 37, 'ffe688'],
    [20, 34, 'cc1716'],
    [18, 32, '570c21'],
    [15, 30, '230c1a'],
  ]) {
    for (let i = -h; i <= h; i++) {
      const x = Math.sin(phase + i * 0.2) * 1.6
      const d = Math.round((w + rand() * 2) * Math.sqrt(1 - (i * i) / (h * h)))
      g.rect(c, 50 - d + x, 56 + i, 2 * d + 1, 1)
    }
  }
  both(50, 56, () => {
    poly(red, 0, -23, 14, 0, 0, 23)
    poly(amber, 0, -20, 11, 0, 0, 20)
    poly(milk, 0, -16, 9, 0, 0, 16)
    poly('a60e12', 0, -11, 3, 1, 0, 12)
  })
  for (let i = 0; i < 54; i++) {
    const x = rand() * 94 + 2,
      y = rand() * 108
    if (Math.abs(x - 50) > 27) dot(i % 2 ? red : amber, x, y)
  }
  return g
}

// El borde oscuro permite ver el hueco entre dos proyectiles, incluso a contraluz.
export function orb(frame, boss) {
  const g = pixels(40, 40)
  const { oval, poly, dot, line } = g
  const [rim, shade, main, hot] = boss ? ['651123', 'cb210e', 'ff7c0c', 'ffdf32'] : ['242451', '005aba', '01bfef', '70fff1']
  const step = Math.PI / 9
  for (let i = 0; i < 9; i++) {
    const a = step * (i * 2 + frame * 0.57)
    const x = 19 + Math.cos(a) * 13,
      y = 19 + Math.sin(a) * 13
    const l = 15 + ((i * 3 + frame) % 5)
    poly(rim, x - 3, y - 2, 19 + Math.cos(a + 0.28) * l, 19 + Math.sin(a + 0.28) * l, x + 3, y + 1)
    dot(main, 19 + Math.cos(a + 0.21) * l, 19 + Math.sin(a + 0.21) * l)
  }
  oval(rim, 19, 19, 14, 14)
  oval(shade, 19, 19, 12, 12)
  oval(main, 19, 18, 10, 10)
  oval(hot, 18, 18, 7, 8)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * Math.PI + frame * 0.34
    line(hot, 19 + Math.cos(a) * 6, 19 + Math.sin(a) * 6, 19 + Math.cos(a + 0.25) * 11, 19 + Math.sin(a + 0.25) * 11, 2)
  }
  oval('fffde1', 19, 19, 5, 5)
  poly('ffffff', 19, 10, 21, 17, 27, 19, 21, 21, 19, 28, 17, 21, 11, 19, 17, 17)
  g.outline(k)
  return g
}
