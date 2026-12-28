import { sheet } from './pixels.mjs'
import { brute, lantern, remains } from './creatures.mjs'
import { face, pickup, rift, orb } from './icons.mjs'
import { shotgun, blaster } from './arms.mjs'
import { title } from './title.mjs'
import { imp } from './trasgo.mjs'
import { patron } from './terraza.mjs'
import { beer, heart, litter } from './plaza.mjs'

export async function sprites() {
  await sheet('enemies', 10, 6, (i, row) => {
    if (i > 6) return row < 3 ? remains(row, i - 7) : litter(row, i - 7)
    if (row === 3) return imp(i)
    if (row >= 4) return patron(i, row === 5)
    return row === 1 ? lantern(i) : brute(i, row === 2)
  })
  await sheet('toast', 4, 2, (i, row) => patron(0, row === 1, i))
  await sheet('heart', 4, 1, heart)
  await sheet('weapons', 3, 2, (i, row) => (row ? blaster(i) : shotgun(i)))
  await sheet('face', 6, 3, face)
  await sheet('pickups', 3, 1, pickup)
  await sheet('rift', 8, 1, rift)
  await sheet('orbs', 4, 3, (i, row) => (row === 2 ? beer(i) : orb(i, row)))
  await sheet('title', 1, 1, title)
  await sheet('icon', 1, 1, () => brute(0))
}
