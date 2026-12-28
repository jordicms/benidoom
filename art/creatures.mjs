import { pixels } from './pixels.mjs'

const ink = '140f1b',
  pit = '270f21',
  dark = '421627',
  bone = 'f9deaa',
  ivory = 'fff9d8',
  sand = 'db9966',
  rust = '8b4637'
const coal = '292237',
  iron = '484256',
  steel = '827989',
  hot = 'ff6b20',
  gold = 'ffb62b',
  light = 'fff484'

function horn({ poly, line }, large = false) {
  poly(ink, 7, 1, 16, -7, 22, -9, 24, -14, 23, -23, 29, -18, 32, -10, 31, -4, 25, 4, 12, 10)
  poly(rust, 8, 0, 21, -6, 26, -12, 25, -20, 29, -15, 30, -6, 26, 1, 13, 8)
  poly(sand, 9, -1, 22, -8, 26, -13, 25, -20, 29, -14, 28, -6, 24, -1, 14, 5)
  poly(bone, 12, -3, 21, -7, 26, -13, 25, -20, 29, -14, 27, -8, 22, -3, 15, 2)
  poly(ivory, 15, -4, 23, -8, 26, -14, 27, -11, 24, -6, 16, -1)
  line(rust, 20, -5, 24, 0)
  line(sand, 24, -8, 28, -5)
  line(rust, 16, -2, 18, 3)
  if (large) {
    poly(ink, 10, 4, 24, 4, 31, 1, 28, 8, 19, 12, 14, 11)
    poly(gold, 13, 6, 24, 5, 29, 3, 26, 7, 17, 10)
  }
}

function skull(g, x, y, frame) {
  const { poly, line, rect, both, oval } = g
  const bite = frame === 5 ? 4 : frame === 4 ? 2 : 0
  both(x, y, () => {
    horn(g)
    poly(pit, 0, -6, 9, -4, 14, 0, 15, 7, 12, 14, 9, 23 + bite, 3, 27 + bite, 0, 27 + bite)
    poly('a12b2a', 0, -5, 9, -3, 13, 2, 13, 7, 10, 12, 8, 19, 0, 12)
    poly('e84a26', 0, -5, 7, -4, 11, -1, 10, 3, 2, 7, 0, 6)
    poly('ff8337', 1, -5, 7, -4, 10, -1, 5, -2, 3, 2, 1, 3)
    poly('7b1c28', 0, -8, 5, -5, 2, -1, 0, 4)
    line(hot, 0, -6, 2, -4)
    poly(rust, 9, 4, 19, 0, 16, 6, 11, 11)
    poly(sand, 13, 4, 18, 1, 15, 6, 13, 7)
    poly(ink, 1, 8, 8, 5, 12, 5, 10, 11, 4, 13, 1, 11)
    poly(hot, 2, 9, 10, 6, 8, 11, 5, 11)
    poly(light, 2, 9, 9, 7, 7, 10, 4, 10)
    rect(ivory, 5, 9, 2, 1)
    poly('ff9961', 1, 7, 7, 3, 12, 2, 10, 4, 5, 6)
    poly('ed4927', 12, 10, 10, 15, 3, 17, 4, 13)
    poly('ff8347', 7, 13, 12, 10, 10, 13)
    poly(pit, 0, 10, 4, 14, 3, 16, 0, 15)
    line(ink, 1, 13, 3, 15)
    poly(ink, 0, 16, 10, 15, 8, 22 + bite, 4, 24 + bite, 0, 23 + bite)
    poly('b6342f', 0, 22 + bite, 8, 20 + bite, 7, 24 + bite, 2, 26 + bite, 0, 26 + bite)
    line('ff6a36', 1, 24 + bite, 6, 23 + bite)
    for (let i = 0; i < 3; i++) {
      const u = i * 2 + 1
      poly(bone, u, 16, u + 1, 16, u, 19)
      line(sand, u, 22 + bite, u + 1, 20 + bite)
    }
    poly(ivory, 6, 16, 9, 15, 7, 21)
    poly(bone, 7, 23 + bite, 9, 21 + bite, 10, 15, 11, 20 + bite, 9, 24 + bite)
  })
  oval(ink, x - 1, y + 14, 1, 1)
  line(hot, x - 1, y + 6, x - 1, y + 11)
}

function bell(g, x, y, attack) {
  const { poly, rect, line, both, oval } = g
  both(x, y, () => {
    horn(g, true)
    poly(ink, 0, -15, 8, -14, 12, -10, 15, -9, 16, 9, 22, 17, 21, 22, 0, 24)
    poly('86412b', 0, -13, 7, -12, 13, -8, 14, 7, 18, 17, 0, 21)
    poly('c47936', 0, -12, 6, -11, 12, -7, 13, 7, 16, 15, 0, 16)
    poly('f0b858', 1, -11, 6, -10, 10, -7, 8, 7, 10, 15, 4, 16)
    line('ffe3a2', 5, -9, 7, 4, 2)
    for (const j of [-7, -3, 13, 16, 19]) {
      const w = j < 0 ? 14 : j === 13 ? 16 : 21
      rect('743024', 0, j, w, 3)
      rect('ffcd6a', 1, j, w - 1, 1)
      line('ffe5a0', 2, j, 8, j)
    }
    poly(ink, 0, 4, 11, 0, 14, 3, 11, 9, 5, 14, 0, 14)
    poly('f32b16', 0, 6, 10, 2, 11, 6, 6, 11, 0, 12)
    poly('ff9f20', 0, 6, 10, 3, 8, 7, 3, 10, 0, 10)
    line(ink, 12, -4, 9, -1)
    line(ink, 9, -1, 12, 3)
    line(dark, 12, 10, 8, 17, 2)
    line('ff6c11', 12, 9, 9, 15)
    rect('b85523', 1, 20, 16, 2)
    for (let k = 0; k < 4; k++) rect(ink, k * 4, 17, 2, 2)
  })
  oval(light, x - 1, y + 8, attack ? 6 : 4, 5)
  oval(pit, x - 1, y + 8, 1, 4)
  oval(iron, x - 1, y + 26, 5, 5)
  oval(sand, x - 2, y + 25, 3, 3)
  rect(ivory, x - 3, y + 23, 2, 2)
}

export function brute(frame, boss = false) {
  const g = pixels(112, 112)
  const { both, poly, group, line, rect, oval, dot } = g
  const [sh, mid, red, hi, rim] = boss
    ? ['361b32', '542a44', '883d41', 'ce6538', 'ffba46']
    : ['541426', '98202a', 'cc302a', 'ef5028', 'ff9151']
  const step = [0, 1, 0, -1, 0, 0, 0, 0][frame]
  const crouch = [1, -1, 1, -1, 4, 3, -1, 8][frame]
  const x = 56 + (frame === 6 ? -3 : step),
    y = 29 + crouch
  const attack = frame === 5
  const charge = frame === 4
  // El Campanero lleva los doce rayos de la esfera del reloj, dos
  // campanas encadenadas y una casulla de terciopelo hecha jirones.
  if (boss) {
    both(x, y, () => {
      poly(ink, 0, 9, 26, 10, 31, 42, 38, 64, 28, 58, 25, 74, 16, 66, 8, 72, 0, 57)
      poly('481732', 0, 12, 24, 12, 29, 44, 35, 60, 27, 54, 24, 68, 16, 61, 8, 70, 0, 56)
      poly('942036', 12, 24, 19, 21, 24, 48, 30, 54, 27, 48, 23, 60, 16, 54)
      line('ce5e27', 25, 24, 27, 47, 2)
      line(sand, 25, 51, 25, 61)
      for (let j = 0; j < 6; j++) {
        const a = (j + 0.6) * 0.269 - 0.05
        const reach = 41 + (j % 2 ? 1 : 6) + (charge ? 3 : 0)
        const u = Math.round(Math.sin(a) * reach),
          v = Math.round(23 - Math.cos(a) * reach)
        const k = Math.round(Math.sin(a) * 23),
          l = Math.round(23 - Math.cos(a) * 23)
        poly(ink, k - 4, l + 3, u, v, k + 3, l + 4)
        line('ca7232', k, l, u - 1, v + 2, 2)
        line(gold, k, l, u - 1, v + 2)
        dot(ivory, u - 1, v + 2)
        if (charge) rect(light, u, v, 3, 3)
      }
      const dx = 45,
        dy = 50 - step * 3
      for (let i = 0; i < 9; i++) {
        const u = 33 + Math.round(Math.sqrt(i) * 4.3),
          v = 9 + Math.round((i * (dy - 11)) / 8)
        oval(ink, u, v, 3, 3)
        oval(i % 2 ? gold : rust, u, v, 1, 2)
      }
      group(dx, dy, 1, () => {
        oval(ink, 0, 9, 3, 4)
        oval(gold, 0, 9, 2, 2)
        poly(ink, -8, 8, -8, 5, -5, 2, -5, -4, -1, -8, 3, -7, 5, -2, 5, 3, 8, 7, 8, 9, -8, 9)
        poly('b86131', -6, 7, -4, 1, -4, -3, 0, -6, 3, -3, 4, 4, 6, 7)
        line(gold, -3, 4, -1, -4, 2)
        line(sand, -6, 7, 6, 7)
        line(ivory, -2, -1, -1, -4)
        line('ffca42', -4, 2, 4, 2)
      })
    })
  }
  // Patas digitígradas con rodilla elevada y pezuñas partidas.
  both(56, 0, (s) => {
    const f = s * step,
      lift = f === -1 ? 6 : 0
    group(f * 2, 0, 1, () => {
      poly(
        ink,
        5,
        y + 29,
        20,
        y + 28,
        28,
        72 - lift,
        27,
        83 - lift,
        22,
        91 - lift,
        28,
        99 - lift,
        29,
        106 - lift,
        8,
        106 - lift,
        9,
        101 - lift,
        12,
        95 - lift,
        12,
        87 - lift,
        8,
        80 - lift,
        2,
        77
      )
      poly(sh, 3, 65, 17, 60, 25, 72 - lift, 25, 80 - lift, 18, 92 - lift, 13, 96 - lift, 13, 86 - lift, 7, 76)
      poly(red, 7, 65, 18, 63, 24, 73 - lift, 22, 83 - lift, 16, 84 - lift, 13, 75 - lift)
      poly(hi, 12, 66, 19, 64, 23, 71 - lift, 18, 78 - lift, 17, 71 - lift)
      line(rim, 19, 66, 23, 73 - lift)
      line(sh, 10, 68, 16, 77 - lift)
      group(1, -lift, 1, () => {
        poly(ink, 12, 82, 21, 77, 26, 77, 24, 86, 17, 92, 12, 90)
        poly(iron, 13, 82, 21, 79, 24, 80, 22, 85, 16, 89, 13, 88)
        poly(steel, 14, 83, 19, 80, 22, 81, 18, 83, 15, 87)
        line(sand, 19, 80, 23, 80)
        poly(mid, 12, 89, 17, 91, 21, 87, 20, 94, 24, 99, 10, 100)
        line(hi, 14, 91, 13, 97, 2)
        line(red, 18, 91, 21, 97)
        poly(iron, 10, 99, 22, 96, 26, 104, 17, 104, 16, 100, 14, 105, 7, 105)
        poly(steel, 10, 99, 15, 99, 11, 101, 9, 104, 8, 104)
        line(rust, 19, 98, 24, 102)
        line(sand, 19, 98, 22, 99)
      })
    })
  })
  both(x, y, (s) => {
    // Tórax, placas abdominales y costuras incandescentes.
    poly(ink, 0, 2, 19, -2, 28, 7, 26, 21, 18, 27, 17, 41, 9, 48, 0, 45)
    poly(sh, 0, 4, 21, 2, 26, 13, 20, 24, 14, 31, 15, 39, 9, 44, 0, 42)
    poly(mid, 1, 5, 15, 3, 25, 7, 23, 20, 13, 25, 0, 24)
    poly(red, 9, 6, 20, 6, 24, 13, 19, 19, 11, 21, 4, 19)
    poly(hi, 14, 6, 21, 7, 21, 11, 18, 10, 12, 15)
    line(rim, 13, 6, 20, 7)
    for (let i = 0; i < 3; i++) {
      const v = 23 + i * 5
      poly(ink, 2, v, 15 - i, v - 2, 12 - i, v + 2, 5, v + 6, 1, v + 5)
      poly(mid, 3, v, 13 - i, v - 2, 10 - i, v + 2, 3, v + 4)
      line(hi, 5, v, 12 - i, v - 2)
      line(hot, 8, v + 2, 12 - i, v)
    }
    poly(coal, 0, 39, 14, 36, 19, 30, 18, 41, 9, 45, 0, 49)
    poly(iron, 4, 40, 16, 36, 12, 41, 5, 44)
    line(sand, 4, 39, 16, 35)
    // Brazaletes y puños en posiciones independientes del ciclo de pasos.
    const forward = attack && s === 1
    const px = forward ? 24 : charge ? 38 : 31 - step * s * 4
    const py = forward ? 14 : charge ? 11 : 35 + step * s * 5
    poly(ink, 20, 5, 34, 8, px + 8, py - 4, px + 6, py + 4, px - 8, py + 7, 19, 18)
    poly(mid, 23, 7, 32, 9, px + 6, py - 3, px - 4, py + 2, 20, 15)
    poly(hi, 27, 9, 32, 10, px + 4, py - 7, px - 1, py - 3, 25, 15)
    line(red, 25, 15, px - 3, py - 2, 2)
    // Hombreras de obsidiana.
    poly(ink, 13, 8, 16, -1, 21, -5, 24, -14, 28, -4, 36, -8, 35, 0, 42, -1, 36, 9, 34, 15, 22, 12)
    poly(coal, 16, 7, 20, -3, 25, -4, 33, 0, 36, 6, 33, 13, 23, 11)
    poly(iron, 19, 1, 24, -2, 31, 1, 34, 6, 27, 4, 20, 7)
    poly(boss ? gold : steel, 18, 2, 23, -3, 29, -1, 31, 1, 25, 0, 20, 4)
    poly(sand, 23, -3, 24, -11, 26, -4)
    poly(bone, 29, -2, 35, -6, 33, 0)
    poly(rust, 35, 3, 40, 0, 36, 7)
    line(boss ? gold : hot, 20, 9, 32, 12, 2)
    rect(light, 23, 7, 2, 2)
    rect(rim, 30, 8, 2, 2)
    group(px, py, 1, () => {
      const v = forward ? 4 : 0
      poly(ink, -10, -11, 6, -14, 11, -5, 8, 5, -6, 6)
      poly(iron, -8, -10, 6, -12, 9, -5, 6, 0, -6, 2)
      poly(coal, -5, -9, 6, -9, 6, -3, -5, 0)
      for (const d of [-11, -4]) {
        line(boss ? gold : steel, -7, d, 6, d - 3, 2)
        rect(sand, 3, d - 1, 2, 2)
        rect(bone, -6, d, 2, 1)
      }
      poly(ink, -7 - v, 2, 8 + v, -2, 10 + v, 6, 6 + v, 14, -4, 17, -12 - v, 12, -13 - v, 5)
      poly(red, -7 - v, 3, 7 + v, 0, 8 + v, 6, 3, 12, -5, 14, -11 - v, 9)
      poly(hi, -8 - v, 4, 3 + v, 1, 6, 4, -2, 6, -10 - v, 9)
      for (let i = 0; i < 3; i++) {
        const a = -7 + i * 6,
          b = 9 - Math.abs(i - 1) * 2
        poly(sh, a - 2, b, a + 2, b - 2, a + 3, b + 6, a - 2, b + 6)
        line(rim, a - 2, b - 1, a + 1, b - 2)
        poly(sand, a - 1, b + 3, a + 2, b + 2, a + 1, b + 7, a - 4, b + 11)
        line(bone, a - 1, b + 3, a - 2, b + 7)
        dot(ivory, a - 3, b + 9)
      }
      poly(bone, -9 - v, 4, -13 - v, 6, -13 - v, 12, -10 - v, 8)
    })
    if (boss)
      for (let i = 0; i < 5; i++) {
        const u = 16 + i * 2,
          v = 11 + 4 * i
        oval(ink, u, v, 3, 3)
        oval(i % 2 ? rust : sand, u, v, 2, 2)
        dot(ink, u, v)
      }
  })
  oval(ink, x - 1, y + 39, 5, 5)
  oval(rust, x - 1, y + 39, 4, 4)
  oval(gold, x - 1, y + 38, 3, 3)
  rect(pit, x - 2, y + 37, 3, 3)
  if (boss) {
    both(x, y, () => {
      poly(ink, 0, 41, 11, 45, 11, 60, 6, 74, 0, 68)
      poly('802239', 0, 42, 9, 46, 9, 57, 6, 70, 0, 65)
      line(gold, 8, 47, 6, 65)
      line(sand, 6, 64, 1, 60, 2)
      poly(hot, 0, 45, 4, 50, 0, 58)
      line(light, 0, 47, 0, 54, 2)
    })
    bell(g, x, y - 1, charge)
  } else skull(g, x, y - 1, frame)
  g.outline(ink)
  return g
}

export function lantern(frame) {
  const g = pixels(112, 112)
  const { both, poly, line, rect, oval, dot } = g
  const mint = '76ffe4',
    blue = '24c2d4',
    teal = '177291',
    violet = '392553'
  const wing = [-3, 11, 26, 10, -8, 21, 6, 6][frame]
  const y = 43 + [0, 2, 1, -1, 2, -3, 3, 6][frame]
  const cast = frame === 4 || frame === 5
  const gleam = cast ? light : mint
  both(56, y, (s) => {
    // Aletas de cristal con nervios de latón.
    poly(
      ink,
      10,
      -7,
      26,
      -18,
      42,
      wing - 32,
      53,
      wing - 26,
      50,
      wing - 12,
      44,
      wing - 4,
      38,
      wing - 4,
      30,
      wing + 6,
      25,
      wing + 16,
      16,
      11
    )
    poly(
      violet,
      13,
      -4,
      24,
      -14,
      44,
      wing - 30,
      51,
      wing - 26,
      49,
      wing - 15,
      44,
      wing - 6,
      36,
      wing - 7,
      25,
      wing + 11,
      16,
      7
    )
    poly(teal, 14, -4, 28, -15, 43, wing - 29, 49, wing - 25, 42, wing - 22, 39, wing - 16, 22, 4)
    poly(blue, 19, -9, 39, wing - 26, 47, wing - 27, 39, wing - 22)
    line(gleam, 24, -13, 42, wing - 29)
    poly(ink, 22, 3, 40, wing - 19, 50, wing - 17, 41, wing - 15, 33, wing - 3, 25, 13)
    poly(teal, 25, 2, 41, wing - 17, 48, wing - 16, 43, wing - 10, 37, wing - 13, 30, wing + 1)
    line(blue, 39, wing - 15, 46, wing - 15)
    line(sand, 18, -8, 35, wing - 28, 2)
    line(bone, 38, wing - 28, 45, wing - 31)
    for (let i = 0; i < 5; i++) {
      const n = (frame + 2 * i + 3 * s) % 4
      const u = 27 + i * 5,
        v = wing + 9 - i * 2 + n
      line(blue, u, v, u + 2, v - 3, 2)
      dot(mint, u + 1, v + 2)
    }
    const sway = [0, 5, 0, -5, 0, 1, -2, 0][frame] * s
    poly(ink, 8, 16, 16, 18, 17, 25, 12, 34, 13 + sway, 44, 8 + sway, 51, 10 + sway, 42, 6, 34)
    poly(teal, 10, 19, 15, 20, 15, 25, 10, 34, 12 + sway, 43, 9 + sway, 48, 10 + sway, 41, 8, 34)
    line(mint, 14, 24, 10, 32)
    line(blue, 10, 34, 12 + sway, 41)
    poly(violet, 0, 13, 7, 23, 4, 36, 5 + sway, 44, 1 + sway, 60, -2 + sway, 47)
    poly(blue, 0, 25, 4, 28, 2, 38, 4 + sway, 45, 1 + sway, 56, 1 + sway, 48)
    poly(ink, 0, -20, 12, -16, 21, -6, 20, 12, 14, 23, 0, 30)
    poly(violet, 0, -17, 11, -14, 18, -5, 18, 10, 13, 20, 0, 27)
    poly(iron, 10, -13, 19, -8, 22, 1, 16, 11, 18, 1)
    poly('8d593f', 0, -18, 12, -14, 18, -8, 23, -3, 21, 0, 0, -6)
    poly(gold, 0, -17, 10, -13, 17, -8, 20, -4, 14, -6, 6, -10, 0, -11)
    poly(ink, 0, -17, 8, -11, 11, -5, 0, -7)
    poly(steel, 0, -15, 6, -11, 6, -8, 0, -10)
    poly(ink, 8, -14, 14, -22, 13, -30, 19, -23, 18, -13, 13, -10)
    poly(sand, 10, -14, 15, -21, 15, -26, 18, -21, 16, -14, 14, -12)
    line(ivory, 14, -17, 16, -22)
    poly(ink, 0, -5, 17, -5, 15, 6, 9, 13, 0, 13)
    poly(teal, 0, -4, 16, -4, 12, 6, 8, 10, 0, 12)
    line(sand, 19, -1, 16, 9, 2)
    line(bone, 19, 1, 18, 6)
    for (let i = 0; i < 3; i++) {
      const a = i * 4
      poly(blue, a + 1, 13, a + 4, 12 - i, a + 2, 22 - i)
      line(gleam, a + 2, 14, a + 2, 16 - i)
    }
    line(sand, 12, 19, 16, 15, 2)
  })
  oval(ink, 55, y + 2, 11, 12)
  oval(blue, 55, y + 2, 10, 10)
  oval(gleam, 55, y + 1, 9, 8)
  oval(ink, 55, y + 1, cast ? 2 : 4, 7)
  rect('ffffff', 51, y - 5, 4, 4)
  rect(ivory, 58, y + 4, 2, 2)
  if (cast) {
    oval(blue, 55, y + 25, 9, 8)
    oval(mint, 55, y + 25, 6, 6)
    oval(ivory, 55, y + 25, 4, 4)
  }
  g.outline(ink)
  return g
}

// El impacto rompe la armadura y deja fragmentos de metal, cristal o hueso
// sobre el pavimento. La altura de cada pieza cae en tres fotogramas.
export function remains(type, frame) {
  const g = pixels(112, 112)
  const { both, poly, rect, line, oval, dot } = g,
    fly = type === 1
  const lift = [33, 12, 0][frame]
  const cold = fly ? '30cbdd' : hot,
    lightest = fly ? '92fff5' : gold
  oval(ink, 55, 103, 39, 4)
  oval(pit, 55, 102, 28, 4)
  both(56, 102, (side) => {
    for (let i = 0; i < 13; i++) {
      const u = (i * 17 + side * 7 + 60) % 47
      const v = -Math.round((((i * 19 + 5) % 32) * lift) / 23) + ((i * 7) % 8) - 4
      const w = (i % 4) + 1
      poly(ink, u - w, v, u - w + 1, v - w - 1, u + w, v - w + 1, u + w + 1, v + 1)
      line([iron, steel, cold, lightest][i % 4], u - w + 1, v - 1, u + w, v - w + 1)
    }
    const k = lift + (side === 1 ? 2 : 0)
    if (fly) {
      poly(ink, 0, -k, 24, -k - 9, 44, -k - 12, 31, -k + 1, 19, -2, 1, -1)
      poly('206f96', 6, -k, 19, -k - 6, 40, -k - 10, 23, -k, 15, -3)
      line(cold, 20, -k - 6, 38, -k - 9, 2)
      line('c8fff2', 24, -k - 7, 37, -k - 9)
    } else {
      poly(ink, 1, -1, 12, -k - 10, 22, -k - 19, 32, -k - 15, 37, -4, 26, -1)
      poly(coal, 4, -2, 13, -k - 8, 20, -k - 14, 31, -k - 13, 35, -5, 25, -2)
      poly(iron, 15, -k - 8, 23, -k - 17, 30, -k - 13, 25, -k - 9)
      line(steel, 16, -k - 9, 23, -k - 15, 2)
      line(sand, 19, -k - 13, 24, -k - 15)
      line(cold, 19, -k - 5, 33, -k - 4, 2)
      if (lift > 0) {
        line(iron, 17, -k - 2, 12, -4, 3)
        line(iron, 32, -k - 3, 35, -6, 2)
        line('862636', 25, -k - 3, 31, -4, 4)
        line(hot, 18, -k + 9, 27, -k + 10, 1)
        line(sand, 25, -k + 3, 28, -k + 10)
      }
      poly(ink, 3, -k - 6, 10, -k - 12, 20, -k - 9, 27, -k - 19, 26, -k - 9, 19, -k - 3)
      poly(sand, 6, -k - 6, 11, -k - 10, 20, -k - 7, 25, -k - 15, 24, -k - 9, 17, -k - 4)
      line(bone, 16, -k - 7, 21, -k - 7, 2)
      line(ivory, 21, -k - 7, 25, -k - 14)
    }
  })
  const y = 95 - lift
  oval(ink, 55, y, 12, 8)
  oval(fly ? '393963' : '832235', 55, y - 1, 10, 6)
  line(fly ? '2edff5' : 'f05621', 47, y - 3, 63, y - 3, 2)
  rect(ink, 50, y - 4, 11, 2)
  rect(lightest, 53, y - 4, 6, 1)
  for (let i = 0; i < 16; i++) {
    const u = ((i * 31 + 2) % 100) + 6,
      v = ((i * 5) % 7) + 96 - (i % 3) * 3
    dot(i % 2 ? lightest : cold, u, v)
  }
  g.outline(ink)
  return g
}
