// Coordenadas en metros del marco local de Brisa. El mar queda hacia +X.
export const start = { x: -989.2, z: -251.9, yaw: Math.PI / 2 }
export const limits = { left: -1008, right: -891, top: -346, bottom: -201 }
export const seals = [
  { x: -967.1, z: -275, name: 'Sant Tomàs' },
  { x: -928.7, z: -327.4, name: 'El Trinquet' },
  { x: -917.4, z: -251.2, name: 'Plaça de la Constitució' },
]
export const bossHome = { x: -969, z: -249.6, name: 'El Campanero' }

// Cercos visibles en las salidas del sector. Los extremos se empotran en la manzana.
export const exits = [
  [-986, -343, -956, -343],
  [-921, -341, -905, -341],
  [-900, -232, -900, -212],
  [-913, -206, -894, -206],
  [-991, -206, -961, -206],
  [-1006, -237, -988, -217],
  [-1002, -272, -1002, -233],
  [-977.8, -316, -978.3, -333],
  [-900, -308, -900, -294],
  [-957, -342, -957, -332],
  [-1011, -272, -989, -272],
]
export const roadLamps = [
  [-980.2, -223],
  [-981, -244],
  [-963, -257],
  [-976, -274],
  [-972.7, -295],
  [-960.4, -311],
  [-970, -331],
  [-954.7, -323.7],
  [-930.7, -330],
  [-910.5, -322],
  [-914, -302.5],
  [-906.7, -282.7],
  [-911, -262],
  [-919.5, -231],
  [-937, -235],
  [-957, -240],
  [-962, -264.5],
]
export function streetObjects(map) {
  const { plaza } = map
  const objects = []
  function add(type, x, z, angle, w, d, height, solid = true) {
    objects.push({ type, x, z, angle, w, d, height, solid })
  }
  for (const [x, z, height = 7.6] of [...plaza.palms, ...plaza.datileras]) add('palm', x, z, 0, 0.42, 0.42, height)
  for (const [x, z, r] of map.trees) add('tree', x, z, 0, 0.33, 0.33, r)
  for (const [x, z, yaw] of plaza.benches) add('bench', x, z, yaw, 1.9, 0.55, 0.89)
  for (const [x, z, yaw] of plaza.ladrillo) add('brick', x, z, yaw, 2.1, 0.6, 0.48)
  for (const [x, z] of [...plaza.lamps, ...roadLamps]) add('lamp', x, z, 0, 0.19, 0.19, 4.3)
  for (const [x, z] of map.planters) add('pot', x, z, 0, 0.85, 0.85, 1.06)
  add('font', plaza.fountain[0] - 1, plaza.fountain[1], 0, 2.5, 2.6, 1.4)
  for (const [x, z, u, v] of exits)
    add('gate', (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x), Math.hypot(u - x, v - z), 0.55, 3.8)
  return objects
}

export function rectangle({ x, z, angle, w, d }) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j]) => [x + (i * c * w + j * s * d) / 2, z + (-i * s * w + j * c * d) / 2])
}

export const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
export const direction = (p, q) => Math.atan2(q.x - p.x, p.z - q.z)
export const angleDiff = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
export function random(seed = 83) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// El recorrido por las tres brechas forma una vuelta al casco. Tras el
// tercer sello, el campanario llama al jugador de nuevo a Sant Tomàs.
export const waves = [
  [
    [0, -981.8, -251.76],
    [0, -974.5, -246],
    [1, -976, -256.45],
    [0, -969, -271],
    [1, -970.5, -282],
  ],
  [
    [0, -967, -308],
    [1, -965, -316],
    [0, -970, -325],
    [0, -952, -326],
    [1, -941, -327],
    [0, -920, -328],
  ],
  [
    [1, -912, -304],
    [0, -910, -290],
    [0, -912, -268],
    [1, -925, -258],
    [0, -915, -231],
    [1, -906, -228],
    [0, -924, -246],
  ],
  [
    [2, bossHome.x, bossHome.z],
    [0, -975, -261],
    [1, -978, -248],
  ],
]

export const supplies = [
  [1, -984, -253.6],
  [2, -974, -257],
  [0, -991, -254],
  [1, -970, -284],
  [0, -962, -311],
  [1, -966, -321],
  [2, -944.5, -326.8],
  [1, -913, -323],
  [0, -909, -289],
  [1, -913, -263],
  [2, -921.7, -251],
  [0, -911, -229],
  [1, -942, -233.5],
  [1, -955, -261.6],
  [0, -975, -229],
  [2, -988, -262.7],
  [1, -962, -245.4],
  [0, -972, -269.5],
]
