import { sheet } from './pixels.mjs'
import { brute, lantern, remains } from './creatures.mjs'
import { face, pickup, rift, orb } from './icons.mjs'
import { shotgun, blaster } from './arms.mjs'
import { title } from './title.mjs'

export async function sprites() {
  await sheet('enemies', 10, 3, (i, row) => (i > 6 ? remains(row, i - 7) : row === 1 ? lantern(i) : brute(i, row === 2)))
  await sheet('weapons', 3, 2, (i, row) => (row ? blaster(i) : shotgun(i)))
  await sheet('face', 6, 3, face)
  await sheet('pickups', 3, 1, pickup)
  await sheet('rift', 8, 1, rift)
  await sheet('orbs', 4, 2, orb)
  await sheet('title', 1, 1, title)
  await sheet('icon', 1, 1, () => brute(0))
}
