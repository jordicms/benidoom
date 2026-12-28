import { clamp } from './level.js'

export function inputs(canvas, settings, actions) {
  const keys = new Set(),
    pointers = new Map()
  const stick = document.getElementById('stick')
  let stickId,
    forward = 0,
    right = 0,
    x = 0,
    y = 0,
    down = false,
    keyboardAim = false,
    wasLocked = false
  const locked = () => document.pointerLockElement === canvas
  const assisted = () => keyboardAim || actions.touch() || !locked()
  function rotate(dx, dy, touch = false) {
    if (dx || dy) keyboardAim = false
    const scale = (touch ? 4.05 / Math.max(350, innerWidth) : 0.00255) * settings.sensitivity
    actions.look(dx * scale, -dy * scale * (settings.invert ? -1 : 1) * (touch ? 0.42 : 0.72))
  }
  function lock() {
    if (locked() || actions.touch() || !canvas.requestPointerLock) return
    try {
      canvas.requestPointerLock()?.catch(() => {})
    } catch {}
  }
  function unlock() {
    wasLocked = false
    if (locked()) document.exitPointerLock()
  }
  function reset() {
    pointers.clear()
    keys.clear()
    down = false
    stickId = undefined
    forward = right = 0
    stick.style.transform = ''
    document.querySelectorAll('.pressed').forEach((el) => el.classList.remove('pressed'))
  }
  document.addEventListener('pointerlockchange', () => {
    if (locked()) {
      wasLocked = true
      if (!actions.playing()) unlock()
    } else if (wasLocked) {
      wasLocked = false
      if (actions.playing()) actions.pause()
    }
  })
  window.addEventListener('blur', () => {
    if (actions.playing()) actions.pause()
    reset()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && actions.playing()) actions.pause()
  })
  const held = (code) => keys.has(code)
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const c = e.code
    if (!actions.playing()) {
      if (!e.repeat && actions.menuKey(c, e.target)) e.preventDefault()
      return
    }
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(c)) e.preventDefault()
    if (e.repeat) return
    keys.add(c)
    if (c === 'ArrowLeft' || c === 'ArrowRight') keyboardAim = true
    if (c === 'Escape' || c === 'KeyP') actions.pause()
    if (c === 'Digit1' || c === 'Digit2') actions.equip(c === 'Digit2' ? 1 : 0)
    if (c === 'Space') actions.tap()
    if (c === 'KeyQ') actions.equip()
    if (c === 'KeyM' || c === 'Tab') actions.map()
    if (c === 'KeyF') actions.fullscreen()
    if (c === 'KeyV') actions.sound()
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (actions.playing() && Math.abs(e.deltaY) > 3) {
        e.preventDefault()
        actions.wheel()
      }
    },
    { passive: false }
  )
  document.addEventListener('mousemove', (e) => {
    if (actions.playing() && locked()) rotate(e.movementX, e.movementY)
  })
  canvas.addEventListener('pointerdown', (e) => {
    if (!actions.playing()) return
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      pointers.set(e.pointerId, { role: 'look', x: e.clientX, y: e.clientY })
      canvas.setPointerCapture(e.pointerId)
      return
    }
    if (!locked()) {
      pointers.set(e.pointerId, { role: 'mouse', x: e.clientX, y: e.clientY })
      canvas.setPointerCapture(e.pointerId)
    }
  })
  // Con la captura bloqueada, el botón derecho puede seguir pulsado para
  // apuntar. El segundo botón produce mousedown pero no otro pointerdown.
  canvas.addEventListener('mousedown', (e) => {
    if (!actions.playing() || actions.touch() || e.button !== 0) return
    down = true
    actions.tap()
    if (!(e.buttons & 2)) lock()
  })
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) down = false
  })
  for (const name of ['joystick', 'shoot', 'swap']) {
    const el = document.getElementById(name)
    el.addEventListener('pointerdown', (e) => {
      if (!actions.playing()) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { role: name, x: e.clientX, y: e.clientY })
      if (name === 'joystick') {
        const b = el.getBoundingClientRect()
        stickId = e.pointerId
        x = b.left + b.width / 2
        y = b.top + b.height / 2
        moveStick(e)
      } else {
        el.classList.add('pressed')
        if (name === 'shoot') actions.tap()
        else actions.equip()
      }
    })
  }
  function moveStick(e) {
    const dx = e.clientX - x,
      dy = e.clientY - y
    const r = stick.parentElement.offsetWidth * 0.32
    const d = Math.max(r, Math.hypot(dx, dy))
    right = clamp(dx / d, -1, 1)
    forward = clamp(-dy / d, -1, 1)
    stick.style.transform = 'translate(' + right * r + 'px,' + -forward * r + 'px)'
  }
  window.addEventListener('pointermove', (e) => {
    if (!actions.playing()) return
    const pt = pointers.get(e.pointerId)
    if (!pt) return
    if (e.pointerId === stickId) moveStick(e)
    else if (pt.role === 'look' || pt.role === 'shoot' || (pt.role === 'mouse' && !locked())) {
      rotate(e.clientX - pt.x, e.clientY - pt.y, pt.role !== 'mouse')
    }
    pt.x = e.clientX
    pt.y = e.clientY
  })
  function up(e) {
    if (e.pointerType === 'mouse') down = false
    if (e.pointerId === stickId) {
      stickId = undefined
      right = forward = 0
      stick.style.transform = ''
    }
    const role = pointers.get(e.pointerId)?.role
    if (role === 'shoot' || role === 'swap') document.getElementById(role).classList.remove('pressed')
    pointers.delete(e.pointerId)
  }
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  function read() {
    const turning = Number(held('ArrowRight')) - Number(held('ArrowLeft'))
    return {
      forward: forward + Number(held('KeyW') || held('ArrowUp')) - Number(held('KeyS') || held('ArrowDown')),
      right: right + Number(held('KeyD')) - Number(held('KeyA')),
      turn: turning,
      run: held('ShiftLeft') || held('ShiftRight') || Math.hypot(forward, right) > 0.97,
      fire: down || held('Space') || Array.from(pointers.values()).some((p) => p.role === 'shoot'),
      assist: assisted(),
    }
  }
  return { read, reset, lock, unlock, locked, assisted }
}
