import { loadSector } from './pack.js'
import { makeArena } from './arena.js'
import { createView } from './view.js'
import { atlases } from './materials.js'
import { actors, loadArt } from './actors.js'
import { clamp } from './level.js'
import { Game, modes } from './game.js'
import { hud } from './hud.js'
import { soundtrack } from './audio.js'
import { inputs } from './input.js'

const $ = (id) => document.getElementById(id)
const body = document.body
const prefsKey = 'benidoom-1'
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}
const settings = {
  difficulty: 1,
  quality: 'auto',
  effects: 0.85,
  music: 0.51,
  sensitivity: 1,
  muted: false,
  invert: false,
  gentle: matchMedia('(prefers-reduced-motion: reduce)').matches,
  ...read(prefsKey),
}
const storage = read(prefsKey + '-scores')
const sound = soundtrack(settings)
const touch = () => body.dataset.input === 'touch'
body.dataset.input = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse'
window.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') body.dataset.input = 'touch'
    if (e.pointerType === 'mouse') body.dataset.input = 'mouse'
  },
  true
)

let screen = 'loading',
  previous = 'home-menu',
  game,
  view,
  world,
  ui,
  controls,
  arena
let last = 0,
  coverClock = 0,
  lastPaint = 0,
  lastScroll = 0,
  finale = 0,
  auto = 1,
  tapped = false
const playing = () => screen === 'play'

function show(name) {
  screen = name
  body.dataset.screen = name
  document.activeElement?.blur()
  for (const el of document.querySelectorAll('.screen')) el.hidden = el.id !== name
  $('footer').hidden = name !== 'home-menu'
  $('hud').hidden = !playing()
  $('overlay').hidden = !playing()
  $('difficulty-note').hidden = previous !== 'paused'
  controls?.reset()
  tapped = false
  if (!playing()) {
    controls?.unlock()
    if (name !== 'result' && name !== 'finale') sound.pause()
  }
  if (name === 'map') ui.plan(game)
  if (name === 'home-menu') {
    game = null
    world.clear()
    ui.clear()
    resize()
  }
  if (playing()) {
    sound.start()
    controls.lock()
    last = performance.now()
  }
}

function syncSound() {
  $('sound')
    .querySelector('use')
    .setAttribute('href', settings.muted ? '#mute' : '#volume')
  const label = settings.muted ? 'Activar sonido' : 'Silenciar'
  $('sound').setAttribute('aria-label', label)
  $('sound').title = label + ' (V)'
  sound.volume()
}
function toggleSound() {
  settings.muted = !settings.muted
  save(prefsKey, settings)
  syncSound()
}
function full() {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
  change?.catch(() => {})
}
$('sound').onclick = toggleSound
$('full').onclick = full
$('full').hidden = !document.fullscreenEnabled
document.addEventListener('fullscreenchange', () => {
  $('full')
    .querySelector('use')
    .setAttribute('href', document.fullscreenElement ? '#shrink' : '#expand')
  $('full').setAttribute('aria-label', document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa')
})
syncSound()
for (const el of $('options').querySelectorAll('input,select')) {
  const key = el.id
  if (el.type === 'checkbox') el.checked = settings[key]
  else el.value = settings[key]
  el.addEventListener('input', () => {
    settings[key] = el.type === 'checkbox' ? el.checked : key === 'quality' ? el.value : Number(el.value)
    if (key === 'music' || key === 'effects') settings.muted = false
    save(prefsKey, settings)
    syncSound()
    if (key === 'quality') resize()
  })
}

function menuKey(code, el) {
  if (code === 'Escape' || (code === 'KeyP' && screen === 'paused')) {
    if (screen === 'map' || screen === 'paused') resume()
    else if (['options', 'controls', 'credits'].includes(screen)) show(previous)
    else if (screen === 'result') show('home-menu')
    return true
  }
  if (screen === 'map' && (code === 'KeyM' || code === 'Tab')) {
    resume()
    return true
  }
  if (code === 'KeyV') {
    toggleSound()
    return true
  }
  if (code === 'KeyF') {
    full()
    return true
  }
  if (['INPUT', 'SELECT'].includes(el.tagName)) return false
  if ((code === 'Enter' || code === 'Space') && el.tagName !== 'BUTTON') {
    if (screen === 'home-menu' || screen === 'result') begin()
    else if (screen === 'paused') resume()
    return true
  }
  if (code === 'ArrowUp' || code === 'ArrowDown') {
    const buttons = Array.from($(screen)?.querySelectorAll('nav button') || [])
    if (!buttons.length) return false
    const index = buttons.indexOf(el)
    buttons[(index < 0 ? 0 : index + (code === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus()
    return true
  }
  return false
}

function pause() {
  if (playing()) show('paused')
}
function resume() {
  if (!game || game.state !== 'play') return
  show('play')
  resize()
}
function begin() {
  finale = 0
  game = new Game(arena, settings.difficulty, event)
  ui.clear()
  world.clear()
  frameHistory = []
  auto = view.software ? 0.47 : 1
  resume()
}

document.querySelectorAll('[data-action]').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action
    if (action === 'start' || action === 'restart') begin()
    if (action === 'resume') resume()
    if (action === 'pause') pause()
    if (action === 'menu') show('home-menu')
    if (action === 'back') show(previous)
    if (action === 'map') show('map')
    if (action === 'reload') location.reload()
    if (['controls', 'credits', 'options'].includes(action)) {
      previous = screen
      show(action)
    }
  })
})

function event(type, obj) {
  world.event(type, type === 'won' ? game.boss : obj)
  sound.event(type, obj, game.player)
  if (type === 'opened') ui.notify('¡Núcleo expuesto! Dispara', game, 2.1)
  if (type === 'sealed')
    ui.notify(game.boss ? '¡El Campanero ha despertado!' : 'Brecha cerrada  ·  ' + game.rift.name, game, 2.2)
  if (type === 'pickup') ui.notify(obj.text, game, 0.94)
  if (type === 'message') ui.notify(obj, game)
  if (type === 'rage') ui.notify('¡Esquiva la descarga!', game)
}

function time(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0')
}
function end() {
  const won = game.state === 'won',
    key = modes[game.mode].name
  const best = storage[key]
  const record = won && (!best || game.score > best.score)
  if (record) {
    storage[key] = { score: game.score, elapsed: game.elapsed }
    save(prefsKey + '-scores', storage)
  }
  $('ending-mode').textContent = key + '  /  ' + game.stage + ' de 3 brechas'
  $('ending').textContent = won ? 'Casco liberado' : 'Has caído'
  $('epilogue').textContent = won ? 'Se ha hecho el silencio en el campanario.' : 'Aún suenan las campanas de Sant Tomàs.'
  $('duration').textContent = time(game.elapsed)
  $('kills').textContent = game.kills
  $('score').textContent = game.score
  $('accuracy').textContent = (game.shots ? Math.round((game.hits / game.shots) * 100) : 0) + '%'
  $('best').textContent = record ? 'Nuevo récord en ' + key : best ? 'Récord en ' + key + ' · ' + best.score + ' puntos' : ''
  show('result')
}

function resize() {
  if (!view || !ui) return
  const menu = screen === 'home-menu' || !game
  body.classList.toggle('retro', !menu && settings.quality === 'low')
  const quality = menu ? 1 : settings.quality === 'low' ? 0.55 : settings.quality === 'high' ? 1 : auto
  view.resize(quality, !menu && settings.quality === 'auto')
  ui.resize()
  if (menu) cover()
  else if (!playing()) paintGame(0)
}
window.addEventListener('resize', resize)

// El menú comparte la cámara, la luz y los sprites con la partida.
function cover() {
  const portrait = innerWidth <= innerHeight
  const narrow = clamp((innerWidth / innerHeight - 0.45) * 2.5, 0, 1)
  const p = { x: -989.2, z: -251.9, yaw: portrait ? 1.662 : 1.372, pitch: portrait ? 0.162 + narrow * 0.048 : 0.12, kick: 0 }
  const lateral = 2 * view.camera.aspect * Math.tan((view.camera.fov * Math.PI) / 360)
  const pose = (fraction, depth) => {
    const dx = (fraction - 0.5) * lateral * depth
    return {
      x: p.x + Math.sin(p.yaw) * depth + Math.cos(p.yaw) * dx,
      z: p.z - Math.cos(p.yaw) * depth + Math.sin(p.yaw) * dx,
    }
  }
  const enemy = (type, f, d, h) => ({ ...pose(f, d), height: h, type, time: coverClock, flash: 0 })
  const cast = {
    player: p,
    enemies: portrait
      ? [enemy(0, 0.567, 7.77 + narrow, 3.54 + narrow * 0.42), enemy(1, 0.208, 9.2, 2.71)]
      : [enemy(0, 0.766, 4.52, 2.76), enemy(1, 0.593, 7.77, 2.67), enemy(0, 0.515, 10.02, 2.6)],
    rift: { ...pose(portrait ? 0.65 : 0.704, 20), height: 5.7, flash: 0 },
    pickups: [],
    orbs: [],
  }
  world.render(cast, p, coverClock, 0)
  view.draw(p, coverClock)
}

function paintGame(dt) {
  const p = game.player,
    t = game.elapsed + game.intro + finale
  const bob = settings.gentle ? 0 : Math.min(1, Math.hypot(p.vx, p.vz) / 6.7)
  const camera = {
    ...p,
    y:
      1.63 +
      0.046 * Math.cos(p.walk) * bob -
      (game.state === 'lost' && !settings.gentle ? Math.min(1, finale * finale * 4) : 0),
    dawn: game.state === 'won' ? Math.min(1, finale) : 0,
    pitch: p.pitch + (settings.gentle ? 0 : p.kick * 0.039),
    roll: settings.gentle ? 0 : 0.006 * Math.sin(p.walk * 0.5) * bob,
  }
  world.render(game, camera, t, dt)
  view.draw(camera, t)
  ui.update(game, settings, touch(), controls.locked(), controls.assisted())
}

let frameHistory = []
// El desenlace no añade tiempo ni puntos. Mientras caen los últimos restos
// de armadura se disipa el eclipse y vuelve la luz al casco.
function finishFrame(dt) {
  finale += dt
  game.player.kick *= Math.exp(-dt * 12)
  paintGame(dt)
  if (finale >= (game.state === 'won' ? 1.1 : 0.54)) end()
}

function tick(now) {
  const dt = clamp((now - last) / 1000, 0, 0.25)
  last = now
  if (playing()) {
    const keys = controls.read()
    if (tapped) keys.fire = true
    tapped = false
    game.advance(dt, keys)
    if (settings.quality === 'auto') {
      frameHistory.push(dt)
      if (frameHistory.length >= 36) {
        const avg = frameHistory.reduce((a, b) => a + b) / frameHistory.length
        frameHistory = []
        const scale = clamp(auto + (avg > 0.032 ? -0.13 : avg < 0.019 ? 0.05 : 0), 0.41, 1)
        if (scale !== auto) {
          auto = scale
          view.resize(auto, true)
        }
      }
    }
    paintGame(dt)
    if (game.state !== 'play') show('finale')
  } else if (screen === 'finale') {
    finishFrame(dt)
  } else if (screen === 'home-menu' && !settings.gentle && !view.software && now - lastPaint > 33) {
    coverClock += Math.min(0.06, (now - lastPaint) / 1000)
    lastPaint = now
    cover()
  }
  requestAnimationFrame(tick)
}

function progress(msg, value) {
  $('load-text').textContent = msg
  $('meter').firstElementChild.style.width = value + '%'
}
async function boot() {
  const canvas = $('city')
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    if (playing()) pause()
    show('loading')
    progress('Se perdió la conexión con la gráfica. Vuelve a cargar la partida.', 0)
    $('loading').querySelector('button').hidden = false
  })
  progress('Cargando Sant Tomàs…', 23)
  const [{ map, arrays }, textures, art] = await Promise.all([
    loadSector(),
    atlases(),
    loadArt(),
    document.fonts.load('24px Jersey'),
  ])
  progress('Encendiendo las farolas…', 61)
  await new Promise(requestAnimationFrame)
  arena = makeArena(map)
  view = createView(canvas, arena, arrays, textures)
  world = actors(view, art)
  ui = hud(arena, art)
  controls = inputs(canvas, settings, {
    playing,
    touch,
    pause,
    menuKey,
    sound: toggleSound,
    fullscreen: full,
    tap() {
      tapped = true
    },
    map() {
      show('map')
    },
    equip(n) {
      game.equip(n ?? 1 - game.player.weapon)
    },
    wheel() {
      if (performance.now() - lastScroll > 230) {
        game.equip(1 - game.player.weapon)
        lastScroll = performance.now()
      }
    },
    look(dx, dy) {
      const p = game.player
      p.yaw += dx
      p.pitch = clamp(p.pitch + dy, -0.57, 0.82)
    },
  })
  progress('La última campanada…', 94)
  await new Promise(requestAnimationFrame)
  show('home-menu')
  sound.preload()
  requestAnimationFrame(tick)
}

boot().catch((error) => {
  console.error(error)
  progress('No se pudo cargar Benidoom. Comprueba que WebGL 2 esté disponible.', 0)
  $('loading').querySelector('button').hidden = false
})
