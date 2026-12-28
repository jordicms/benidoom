import { pixels } from './pixels.mjs'
import { random } from '../src/level.js'

const black = '0e0d16',
  shadow = '191522',
  deep = '292537',
  metal = '44435a',
  blue = '646981',
  silver = '979fba',
  white = 'eee6ce'
const gold = 'f19a36',
  light = 'ffda79',
  brass = 'a05a32',
  brown = '53302c',
  leather = '382235',
  red = 'a82120',
  hot = 'ff5b1e',
  teal = '54fff4'

function arm(g, x, y) {
  const { poly, line, rect, group, oval } = g
  group(x, y, 1, () => {
    poly(black, -8, 2, 12, -2, 21, 7, 23, 24, 16, 42, 9, 65, -16, 112, -78, 112, -28, 55, -24, 24)
    poly(brown, -15, 28, 21, 28, 10, 57, -19, 115, -64, 108, -26, 51)
    poly('a65034', -22, 50, -8, 35, 12, 52, -7, 84, -20, 109, -62, 104)
    poly('de7743', -23, 50, -4, 54, -7, 71, -20, 78, -43, 103, -60, 102)
    poly('f6a05a', -25, 54, -14, 62, -41, 84, -30, 80, -61, 103)
    poly('ffc379', -28, 59, -27, 66, -50, 89)
    line(brass, -29, 78, -16, 68)
    // Placa del antebrazo y correa.
    poly(black, -28, 39, 9, 48, 13, 57, 1, 83, -12, 74, -41, 63)
    poly(deep, -28, 42, 6, 50, 9, 57, 0, 77, -11, 69, -37, 62)
    poly(metal, -25, 43, -5, 50, -18, 68, -38, 61)
    poly(blue, -24, 45, -8, 50, -14, 60, -32, 56)
    poly(silver, -25, 45, -8, 50, -26, 48, -31, 56)
    line(gold, -35, 60, -18, 66, 2)
    for (let i = 0; i < 3; i++) line(deep, -24 + 4 * i, 51 + i, -26 + 4 * i, 54 + i)
    // Guante de trabajo, nudillos y pulgar sobre la corredera.
    poly(shadow, -21, 23, -7, 4, 10, 1, 19, 7, 19, 25, 11, 45, 2, 50, -23, 41)
    poly(leather, -19, 18, -7, 3, 7, 1, 15, 12, 15, 27, 6, 45, -7, 42, -20, 34)
    for (let i = 0; i < 4; i++) {
      const u = -20 + i * 3,
        v = 26 - i * 6
      poly(black, u, v, u + 7, v - 5, u + 22, v + 1, u + 19, v + 9, u + 8, v + 11, u - 3, v + 6)
      poly('663b31', u, v, u + 7, v - 3, u + 19, v + 2, u + 15, v + 7, u + 7, v + 8, u - 1, v + 5)
      poly('a5653d', u + 1, v + 1, u + 5, v - 3, u + 16, v + 2, u + 8, v + 1, u + 4, v + 5, u + 1, v + 5)
      line('f5aa5e', u + 2, v, u + 5, v - 2)
      line(brown, u + 6, v + 5, u + 13, v + 6)
    }
    poly(black, -8, 29, -1, 18, 3, 7, 6, -3, 11, -7, 17, -6, 20, -1, 18, 19, 11, 30, 4, 34)
    poly(brown, -5, 27, 3, 17, 6, 0, 10, -4, 16, -4, 18, 1, 15, 18, 10, 27, 3, 31)
    poly('a56b44', 0, 22, 6, 5, 7, -1, 13, -4, 16, 1, 12, 14, 9, 21)
    poly('dea562', 6, 10, 7, 0, 11, -4, 15, -3, 9, 1)
    line(black, 5, 9, 14, 12, 2)
    line(brass, 7, 7, 15, 10)
    oval(black, -9, 34, 6, 4)
    rect(brass, -13, 32, 8, 4)
    rect(gold, -12, 32, 6, 1)
  })
}

function barrels(g, offset) {
  const { rect, poly, oval, line, both } = g
  const rand = random(134)
  both(104, offset, () => {
    poly(black, 0, 13, 11, 13, 15, 18, 38, 100, 35, 132, 0, 132)
    oval(black, 7, 19, 7, 6)
    oval(metal, 7, 19, 6, 5)
    oval(blue, 6, 18, 5, 4)
    rect(silver, 4, 14, 6, 1)
    // Reflejos longitudinales, irregulares en los dos tubos pavonados.
    for (let y = 16; y < 112; y++) {
      const t = (y - 16) / 96,
        w = Math.round(13 + 24 * t)
      const band = [0, 0.09, 0.16, 0.28, 0.39, 0.45, 0.53, 0.61, 0.66, 0.76, 0.87, 0.96, 1]
      const steel = [black, shadow, deep, metal, blue, silver, blue, metal, deep, shadow, black, brown]
      for (let j = 0; j < steel.length; j++) {
        const a = Math.round(w * band[j]),
          b = Math.round(w * band[j + 1])
        if (b > a) rect(steel[j], a, y, b - a, 1)
      }
      if (y % 3 === 0) rect(white, Math.round(0.49 * w), y, 1, 2)
      if (rand() < 0.4) rect(rand() > 0.5 ? blue : deep, Math.floor(w * rand()), y, 1 + Math.floor(rand() * 3), 1)
      if (rand() < 0.32) rect(brass, w - 1, y, 1, 2)
    }
    // Abrazadera de la boca y dos virolas.
    for (const [v, w, h] of [
      [19, 15, 4],
      [33, 19, 3],
      [75, 30, 6],
      [85, 32, 4],
    ]) {
      poly(black, 0, v - 1, w, v - 1, w + 2, v + h, 0, v + h + 1)
      line(blue, 2, v, w - 2, v)
      rect(metal, 3, v + 1, w - 5, h - 2)
      rect(silver, 5, v, Math.floor(w * 0.4), 2)
      rect(white, 6, v, 3, 1)
      rect(brass, w - 2, v, 2, h - 1)
      line(shadow, 0, v + 2, w - 1, v + 3)
    }
    rect(black, 0, 11, 2, 79)
    rect(metal, 0, 13, 1, 71)
    rect(black, 0, 9, 2, 6)
    rect(hot, 0, 10, 1, 4)
    // Madera alrededor del cañón.
    poly(black, 22, 45, 30, 51, 43, 91, 37, 105, 30, 82)
    poly('7f3622', 23, 46, 29, 53, 41, 90, 35, 96, 31, 80)
    for (let j = 0; j < 8; j++) {
      const y = 49 + j * 5,
        x = 24 + Math.round(j * 1.35)
      line('e0762a', x, y, x + 4, y + 3, 2)
      line(brown, x + 1, y + 2, x + 6, y + 5, 2)
      line('ffc261', x, y, x + 1, y + 1)
    }
  })
}

export function shotgun(pump = 0) {
  const g = pixels(208, 144)
  const { rect, poly, line, oval, both, group } = g
  group(0, 0, 1, () => {
    barrels(g, 0)
    // Cajón de mecanismos de acero azulado, miras abiertas y grabado solar.
    both(104, 0, () => {
      poly(black, 0, 85, 31, 85, 37, 94, 44, 124, 44, 144, 0, 144)
      poly(shadow, 0, 89, 29, 89, 35, 98, 40, 120, 40, 144, 0, 144)
      poly(metal, 0, 89, 28, 89, 34, 99, 37, 112, 0, 112)
      poly(blue, 0, 90, 27, 90, 30, 98, 33, 111, 0, 111)
      poly(deep, 0, 92, 25, 92, 30, 108, 0, 108)
      line(silver, 0, 89, 27, 89, 2)
      line(white, 18, 89, 23, 89)
      line(silver, 27, 90, 33, 107, 2)
      line(black, 7, 96, 21, 96, 2)
      line(black, 7, 101, 22, 101, 2)
      line(metal, 6, 104, 24, 104, 1)
      poly(black, 0, 72, 6, 72, 6, 66, 14, 66, 19, 83, 17, 90, 0, 90)
      poly(blue, 0, 78, 8, 77, 8, 68, 13, 68, 16, 82, 0, 82)
      rect(shadow, 0, 81, 18, 6)
      rect(metal, 2, 82, 12, 3)
      rect(light, 9, 69, 3, 4)
      rect(hot, 9, 72, 3, 2)
      line(black, 0, 110, 35, 110, 3)
      line(blue, 0, 113, 36, 113, 2)
      line(silver, 3, 113, 24, 113)
      poly(metal, 0, 116, 29, 116, 36, 136, 35, 144, 0, 144)
      poly(deep, 0, 117, 26, 117, 30, 144, 0, 144)
      line(metal, 27, 120, 31, 137, 2)
      for (let i = 0; i < 3; i++) {
        const d = 10 + i * 5
        line(brass, d, 120, d + 3, 127, 2)
        line(gold, d + 1, 120, d + 4, 127)
      }
      oval(black, 32, 130, 4, 4)
      oval(blue, 32, 129, 2, 2)
      line(shadow, 31, 130, 33, 128)
      line(brown, 38, 117, 41, 131, 2)
      line(gold, 38, 121, 39, 127)
      line(black, 9, 133, 23, 133, 3)
      line(metal, 10, 136, 25, 136)
    })
    oval(black, 103, 127, 9, 9)
    oval(brass, 103, 126, 7, 7)
    oval(light, 103, 125, 6, 6)
    oval(shadow, 105, 124, 5, 5)
    // Cartuchos de reserva.
    for (let i = 0; i < 3; i++) {
      const x = 139 + 4 * i,
        y = 87 + 14 * i
      poly(black, x - 4, y, x + 10, y - 2, x + 15, y + 9, x + 1, y + 13)
      poly(red, x - 1, y + 1, x + 9, y, x + 12, y + 7, x + 2, y + 9)
      line('ff4423', x + 2, y + 2, x + 10, y + 1, 2)
      rect(brass, x + 7, y, 5, 9)
      oval(brown, x + 11, y + 4, 5, 6)
      oval(gold, x + 11, y + 4, 4, 5)
      oval(light, x + 11, y + 3, 3, 3)
      oval(brass, x + 11, y + 4, 2, 3)
      rect(black, x + 10, y + 3, 2, 2)
    }
    arm(g, 65 - pump * 3, 59 + pump * 11)
  })
  g.outline(black)
  return g
}

export function blaster(frame = 0) {
  const g = pixels(208, 144)
  const { rect, poly, line, oval, both } = g
  arm(g, 122, 107)
  both(104, 0, () => {
    poly(black, 0, 27, 11, 27, 14, 31, 23, 82, 29, 96, 26, 126, 19, 144, 0, 144)
    poly(shadow, 0, 29, 10, 29, 15, 44, 21, 89, 26, 97, 23, 121, 17, 145, 0, 145)
    poly(blue, 0, 32, 10, 32, 18, 80, 0, 80)
    poly(metal, 0, 34, 7, 34, 13, 81, 0, 81)
    line(silver, 9, 33, 16, 79, 2)
    poly(black, 0, 49, 12, 49, 15, 67, 0, 67)
    for (let j = 0; j < 3; j++) {
      rect(metal, 0, 50 + 5 * j, 12 + j, 3)
      rect(teal, 5, 50 + 5 * j, 4 + j, 2)
    }
    poly(deep, 0, 71, 16, 71, 19, 80, 21, 102, 0, 102)
    line(white, 0, 70, 15, 70)
    for (let i = 0; i < 5; i++) {
      line(black, 13 + i, 76 + i * 4, 17 + i, 73 + i * 4, 3)
      line(blue, 14 + i, 76 + i * 4, 17 + i, 74 + i * 4)
    }
    poly(black, 0, 76, 6, 76, 6, 69, 12, 69, 13, 100, 0, 100)
    rect(teal, 7, 71, 3, 4)
    rect(blue, 0, 79, 11, 4)
    rect(shadow, 1, 82, 9, 14)
    line(metal, 2, 86, 8, 86)
    rect(black, 0, 25, 2, 10)
    rect(teal, 0, 26, 1, 6)
    poly(black, 0, 100, 20, 99, 26, 110, 19, 144, 0, 144)
    poly(metal, 0, 102, 18, 102, 23, 109, 15, 141, 0, 141)
    poly(deep, 0, 104, 18, 104, 13, 137, 0, 137)
    line(silver, 0, 102, 18, 102, 2)
    line(blue, 17, 105, 19, 109, 2)
    for (let i = 0; i < 4; i++) {
      rect(black, 0, 110 + i * 6, 13 - i, 5)
      rect(i === 3 && frame ? metal : teal, 1, 111 + i * 6, 10 - i, 2)
    }
    oval(black, 17, 115, 3, 3)
    oval(silver, 17, 115, 1, 1)
    line(gold, 21, 121, 17, 139, 2)
  })
  g.outline(black)
  return g
}
