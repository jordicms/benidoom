import { once } from 'node:events'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'

const executablePath = [
  process.env.CHROME_PATH,
  chromium.executablePath(),
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((path) => path && existsSync(path))
if (!executablePath) throw Error('Indica la ruta de Chrome o Chromium mediante CHROME_PATH.')
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] })
// Pages aloja el juego en una subcarpeta. Una referencia como /game.js debe fallar aquí.
const basePath = '/benidoom/'
const server = serve(0, '127.0.0.1', basePath)
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const site = origin + basePath
const errors = []

function observeSound() {
  window.clips = 0
  window.played = 0
  const decode = AudioContext.prototype.decodeAudioData
  AudioContext.prototype.decodeAudioData = async function (...args) {
    const data = await decode.call(this, ...args)
    if (data.length) window.clips++
    return data
  }
  const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...args) {
    start.call(this, ...args)
    window.played++
  }
}

async function open(hasTouch = false, offline = false, hash = '') {
  const page = await browser.newPage({
    viewport: hasTouch ? { width: 390, height: 844 } : { width: 968, height: 580 },
    hasTouch,
  })
  page.setDefaultTimeout(30000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(0, 120))
  })
  page.on('requestfailed', (r) => errors.push(r.url().slice(0, 120) + ' ' + r.failure().errorText))
  if (offline) {
    await page.context().setOffline(true)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url().slice(0, 120))
    })
    await page.evaluate(observeSound)
    await page.setContent(readFileSync('Benidoom.html', 'utf8'))
  } else {
    await page.addInitScript(observeSound)
    await page.goto(site + hash)
  }
  await page.waitForSelector('#home-menu')
  const visible = (id) => page.waitForSelector('#' + id, { state: 'visible' })
  const act = async (action) => {
    const button = page.locator('[data-action="' + action + '"]:visible')
    if (hasTouch) await button.tap()
    else await button.click()
  }
  const status = async (msg) =>
    page.waitForFunction((msg) => document.querySelector('#status').getAttribute('aria-label').includes(msg), msg)
  const press = (key) => page.keyboard.press(key)
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready
    return document.fonts.check('16px Jersey') && !!document.querySelector('#city').getContext('webgl2')
  })
  assert.ok(fonts)
  return { page, visible, act, status, press }
}

async function desktop() {
  const { page, visible, act, status, press } = await open()
  await act('credits')
  await visible('credits')
  await act('back')
  await act('controls')
  await visible('controls')
  await press('Escape')
  await act('options')
  await page.selectOption('#difficulty', '2')
  await page.check('#gentle')
  await act('back')
  await press('KeyV')
  assert.equal(await page.getAttribute('#sound', 'aria-label'), 'Activar sonido')
  await press('KeyV')
  await act('levels')
  await visible('levels')
  await page.locator('[data-level="casco"]').click()
  await visible('hud')
  await status('14 cartuchos')
  await page.waitForFunction(() => window.clips === 8)
  await page.mouse.down()
  await page.mouse.up()
  await status('13 cartuchos')
  await page.waitForFunction(() => window.played >= 2)
  await page.waitForFunction(() => document.getElementById('goal').textContent.includes('4 guardianes'))
  await press('KeyP')
  await visible('paused')
  await act('options')
  await visible('difficulty-note')
  await page.selectOption('#difficulty', '1')
  await act('back')
  await act('restart')
  await status('20 cartuchos')
  await press('Digit2')
  await status('Pistola')
  await press('KeyQ')
  await status('Escopeta')
  await press('KeyM')
  await visible('plan')
  assert.match(await page.textContent('#route [aria-current]'), /Sant Tomàs/)
  assert.match(await page.textContent('#route-hint'), /5 guardianes/)
  assert.equal(await page.locator('#route li').count(), 4)
  await press('KeyM')
  await visible('hud')
  const before = await page.textContent('#range')
  await page.keyboard.down('KeyW')
  await page.waitForFunction((m) => document.getElementById('range').textContent !== m, before)
  await page.keyboard.up('KeyW')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await visible('paused')
  await act('resume')
  await visible('hud')
  await press('KeyP')
  await act('menu')
  await visible('home-menu')
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('benidoom-1')).gentle))
  await page.close()
  console.log('✓ Menús, opciones, sonido, ratón, teclado, plano, pausa y reinicio')
}

async function duel() {
  const { page, visible, act, status, press } = await open(false, false, '#duelo')
  assert.equal(await page.textContent('#subtitle'), 'Duelo con Don Litrona')
  await act('start')
  await visible('boss')
  await status('20 cartuchos')
  assert.equal(await page.textContent('#boss-name'), 'Don Litrona')
  assert.equal(await page.textContent('#objective'), 'Tragos 0/3')
  assert.ok(await page.isHidden('#defense'))
  await press('Space')
  await status('19 cartuchos')
  await page.waitForFunction(() => document.querySelector('#life i').style.transform !== 'scaleX(1)')
  await press('KeyM')
  await visible('plan')
  assert.equal(await page.locator('#route li').count(), 1)
  assert.match(await page.textContent('#route [aria-current]'), /Don Litrona/)
  await act('resume')
  await press('KeyP')
  await act('restart')
  await status('20 cartuchos')
  assert.equal(await page.locator('#life i').evaluate((el) => el.style.transform), 'scaleX(1)')
  await press('KeyP')
  await act('menu')
  await act('levels')
  await page.locator('[data-level="plaza"]').click()
  await visible('briefing')
  assert.equal(await page.textContent('#objective'), 'Oleada 1/3')
  assert.equal(await page.textContent('#goal'), 'Defiende el corazón')
  assert.ok(await page.isHidden('#boss'))
  await page.close()
  console.log('✓ Enlace al duelo, disparo, salud del jefe, plano, reinicio y vuelta a la plaza')
}

async function withoutPointerLock() {
  const { page, visible, act, status, press } = await open()
  await page.evaluate(() => {
    document.getElementById('city').requestPointerLock = undefined
  })
  await act('start')
  await visible('stop')
  await page.waitForFunction(() => document.getElementById('tutorial').textContent.includes('botón derecho'))
  const orientation = await page.evaluate(() => document.getElementById('arrow').style.transform)
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction((initial) => document.getElementById('arrow').style.transform !== initial, orientation)
  await page.keyboard.up('ArrowLeft')
  const turned = await page.evaluate(() => document.getElementById('arrow').style.transform)
  await page.mouse.move(350, 240)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(445, 240)
  await page.waitForFunction((initial) => document.getElementById('arrow').style.transform !== initial, turned)
  await status('20 cartuchos')
  await page.mouse.down({ button: 'left' })
  await page.mouse.up({ button: 'left' })
  await status('19 cartuchos')
  await page.mouse.up({ button: 'right' })
  await act('pause')
  await visible('paused')
  await act('resume')
  await press('Space')
  await visible('hud')
  await page.close()
  console.log('✓ Giro antes de combatir y disparo al arrastrar sin captura del ratón')
}

async function touchOffline() {
  const { page, visible, act, status } = await open(true, true)
  await act('start')
  await visible('shoot')
  await visible('briefing')
  assert.equal(await page.textContent('#heart-hp'), '100%')
  await page.waitForFunction(() => window.clips === 8)
  await page.tap('#shoot')
  await status('19 cartuchos')
  assert.ok(await page.isHidden('#briefing'))
  await page.tap('#swap')
  await status('Pistola')
  await act('map')
  await visible('plan')
  assert.match(await page.textContent('#route-hint'), /trasgos en patinete/)
  assert.match(await page.textContent('#route [aria-current]'), /Salida del cole/)
  assert.equal(await page.locator('#route li').count(), 4)
  assert.ok(await page.locator('#map').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
  await act('resume')
  await act('pause')
  await act('restart')
  await status('20 cartuchos')
  await page.setViewportSize({ width: 844, height: 390 })
  await visible('shoot')
  const before = await page.textContent('#range')
  const stick = await page.locator('#joystick').boundingBox()
  const client = await page.context().newCDPSession(page)
  const x = stick.x + stick.width / 2,
    y = stick.y + stick.height / 2
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 36, id: 1 }] })
  await page.waitForFunction((m) => document.getElementById('range').textContent !== m, before)
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await act('pause')
  await act('menu')
  await visible('home-menu')
  await page.close()
  console.log('✓ HTML sin red, audio, HUD, disparo, cambio de arma, orientación y palanca táctil')
}

try {
  assert.equal((await fetch(origin + '/game.js')).status, 404)
  assert.equal((await fetch(site + '.git/config')).status, 404)
  assert.equal((await fetch(site + 'ciudad/data/benicassim.json')).status, 404)
  const page = await fetch(site, { headers: { 'accept-encoding': 'gzip' } })
  assert.equal(page.headers.get('content-encoding'), 'gzip')
  const html = await page.text()
  assert.match(html, /BENIDOOM/)
  assert.match(html, /game\.js\?v=[a-f0-9]{12}/)
  assert.match(html, /style\.css\?v=[a-f0-9]{12}/)
  await desktop()
  await duel()
  await withoutPointerLock()
  await touchOffline()
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
  server.close()
}
