import { visibleParts } from './visibility.js'
import * as T from 'three'
import { makeSky } from './sky.js'
import { materials } from './materials.js'
import { buildScenery } from './scenery.js'

export function createView(canvas, arena, arrays, textures) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const software = !!info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(67, 1, 0.065, 210)
  const sky = makeSky(scene)
  const world = materials(arena.map, textures)
  scene.fog = new T.FogExp2(0xc15b52, 0.012)
  const fill = new T.HemisphereLight(0xd6cbff, 0xa9a3ea, 0.84)
  const sun = new T.DirectionalLight(0xffa756, 2.56)
  sun.target.position.set(-952, 0, -272)
  sun.position.copy(sun.target.position).add(new T.Vector3(70, 87, 68))
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -97, right: 97, top: 98, bottom: -98, near: 1, far: 300 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.04
  sun.shadow.bias = -0.0002
  sun.shadow.radius = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = software ? T.BasicShadowMap : T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  scene.add(sun, sun.target, fill)
  buildScenery(scene, arena, arrays, world.city)
  if (software) {
    for (const mesh of scene.children) {
      const map = mesh.material?.map
      if (map) map.anisotropy = 1
    }
    textures.gallery.anisotropy = 1
  }
  const cull = visibleParts(scene, software)
  function resize(quality = 1, adaptive = false, plaza = false) {
    const w = innerWidth,
      h = innerHeight
    const budget = software && adaptive ? 118000 : 1760000
    const full = Math.min(devicePixelRatio, 1.35, Math.sqrt(1760000 / (w * h)))
    const scale = Math.min(full * quality, Math.sqrt(budget / (w * h)))
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
    camera.aspect = w / h
    camera.fov = camera.aspect < 1 ? 79 : 66
    // Mantener al menos 56 grados de visión horizontal en la defensa.
    if (plaza && camera.aspect < 1)
      camera.fov = Math.min(106, Math.max(79, (360 / Math.PI) * Math.atan(0.54 / camera.aspect)))
    camera.updateProjectionMatrix()
  }
  resize()
  const earlySun = new T.Color(0xfde5c3),
    pale = new T.Color(0xe4f6ff)
  let skyMix = 0
  function draw(p, t) {
    camera.position.set(p.x, p.y ?? 1.66, p.z)
    camera.rotation.set(p.pitch ?? 0, -p.yaw, p.roll ?? 0, 'YXZ')
    const dawn = p.dawn ?? 0
    if (dawn !== skyMix) {
      skyMix = dawn
      sun.color.setHex(0xffa756).lerp(earlySun, dawn)
      fill.color.setHex(0xd6cbff).lerp(pale, dawn)
      fill.intensity = 0.84 + dawn * 0.76
      scene.fog.color.setHex(0xc15b52).lerp(pale, dawn)
    }
    sky(camera, t, dawn, p.sunset)
    // Three actualiza también las instancias al terminar el pase de sombras.
    if (renderer.info.render.frame > 1 && !renderer.shadowMap.needsUpdate) cull(camera)
    renderer.render(scene, camera)
  }
  return { software, renderer, scene, camera, resize, draw, uniforms: world.uniforms }
}
