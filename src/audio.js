import { asset } from './files.js'
import { clamp, distance, direction } from './level.js'
import { PADRE, TRASGO, LITRONA, sipTime } from './tardeo.js'

export function soundtrack(settings) {
  let ctx,
    bus,
    music,
    track,
    active = false,
    lastGrowl = 0
  const files = new Map(),
    requests = new Map(),
    decoding = new Map()
  const effects = ['escopeta', 'pistola', 'bestia', 'campana', 'brecha', 'trago', 'jarra']
  function preload() {
    for (const name of [...effects, 'campanas']) {
      if (requests.has(name)) continue
      requests.set(
        name,
        fetch(asset(name + '.mp3'))
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .catch(() => null)
      )
    }
  }
  // El navegador solo concede el audio tras una pulsación. La música y los
  // efectos comparten el reloj que se suspende al abrir el menú.
  function volume() {
    if (!ctx) return
    bus.gain.setTargetAtTime(settings.muted ? 0 : settings.effects * 0.76, ctx.currentTime, 0.015)
    music.gain.setTargetAtTime(settings.muted ? 0 : settings.music * 0.43, ctx.currentTime, 0.055)
  }
  async function load(name) {
    const data = await requests.get(name)
    if (data) files.set(name, await ctx.decodeAudioData(data))
    requests.delete(name)
  }
  function play(name, level = 1, rate = 1, pan = 0, offset = 0, duration, delay = 0) {
    if (!ctx || !active) return
    if (!files.has(name)) {
      const when = ctx.currentTime
      decoding.get(name)?.then(() => {
        if (files.has(name) && ctx.currentTime - when < 0.25) play(name, level, rate, pan, offset, duration, delay)
      })
      return
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      balance = ctx.createStereoPanner()
    source.buffer = files.get(name)
    source.playbackRate.value = rate
    balance.pan.value = pan
    gain.gain.value = level
    source.connect(gain).connect(balance).connect(bus)
    source.start(ctx.currentTime + delay, offset, duration)
  }
  function start() {
    active = true
    if (!window.AudioContext) return
    if (!ctx) {
      try {
        ctx = new AudioContext()
      } catch {
        return
      }
      preload()
      bus = ctx.createGain()
      music = ctx.createGain()
      const limiter = ctx.createDynamicsCompressor()
      bus.connect(limiter)
      music.connect(limiter)
      limiter.connect(ctx.destination)
      volume()
      for (const effect of effects)
        decoding.set(
          effect,
          load(effect).catch(() => {})
        )
      load('campanas')
        .then(() => {
          if (!files.has('campanas')) return
          track = ctx.createBufferSource()
          track.buffer = files.get('campanas')
          track.loop = true
          track.connect(music)
          track.start()
        })
        .catch(() => {})
    }
    ctx.resume().catch(() => {})
  }
  function pause() {
    active = false
    ctx?.suspend().catch(() => {})
  }
  function event(type, source, p) {
    if (!ctx || !active) return
    const world = source?.x != null
    const pan = world ? Math.sin(direction(p, source) - p.yaw) * 0.78 : 0
    const gain = world ? clamp(10 / (distance(p, source) + 5), 0.19, 0.95) : 1
    switch (type) {
      case 'drink':
        for (let i = 0; i < source.drinks; i++) play('trago', 0.95, 0.83 + i * 0.15, pan, 0, 0.39, sipTime(i))
        break
      case 'smash':
        play('jarra', gain * 0.69, 0.93 + Math.random() * 0.22, pan)
        break
      case 'heartbeat':
        play('campana', 0.39, 0.5, pan, 0.1, 0.43)
        break
      case 'lastRound':
        play('bestia', 0.94, 0.57, pan)
        play('campana', 0.67, 1.52)
        break
      case 'cleared':
        play('campana', 0.74, 1.2)
        break
      case 'arrival':
        play('bestia', 0.42 * gain, source.type === TRASGO ? 2.45 : 0.93, pan, 0, 0.47)
        break
      case 'fire':
        play(source ? 'pistola' : 'escopeta', source ? 0.74 : 1, 0.97 + Math.random() * 0.06)
        break
      case 'volley':
        if (source.type >= PADRE) play('brecha', gain * 0.59, 1.81, pan, 0, 0.36)
        else play('pistola', gain * 0.49, source.type === 2 ? 0.41 : 0.64, pan)
        break
      case 'kill':
        play('bestia', 0.47 * gain, source.type === 1 || source.type === TRASGO ? 2.16 : 0.91, pan)
        break
      case 'charge':
        if (source.type === LITRONA) play('bestia', gain * 0.56, 0.73 + source.drinks * 0.17, pan, 0.06, 0.37)
        if (source.type === TRASGO) play('bestia', gain * 0.35, 2.4, pan, 0.03, 0.29)
        if (source.type === 2) play('campana', gain * 0.56, source.enraged ? 1.13 : 0.79, pan, 0, 0.7)
        else if (source.type === 0) play('bestia', 0.33 * gain, 1.37, pan, 0.05, 0.35)
        break
      case 'wake':
        if (source.type === PADRE) {
          play('trago', 0.56 * gain, 1.22, pan, 0, 0.39, 0.16)
          break
        }
        if (source.type === TRASGO) break
        if (ctx.currentTime - lastGrowl > 1.8) {
          play('bestia', 0.56 * gain, source.type === 2 ? 0.66 : 1.14, pan)
          lastGrowl = ctx.currentTime
        }
        break
      case 'switch':
        play('escopeta', 0.31, 1.31, 0, 0.33, 0.31)
        break
      case 'pickup':
        play('brecha', 0.47, 1.83, 0, 0.237)
        break
      case 'ouch':
        play('bestia', 0.38, 1.54, 0, 0.2, 0.29)
        break
      case 'opened':
        play('campana', 0.81, 1.28)
        break
      case 'sealed':
        play('brecha')
        play('campana', 1, 0.84)
        break
      case 'won':
        play('brecha', 0.81, 0.59)
        play('campana', 1, 1)
        break
      case 'lost':
        play('campana', 0.8, 0.54)
        break
      case 'rage':
        play('bestia', 1, 0.61)
        break
    }
  }
  return { preload, start, pause, volume, event }
}
