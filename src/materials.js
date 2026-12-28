import { asset } from './files.js'
import * as T from 'three'
import { random } from './level.js'

export function paint(width, height, draw) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  draw(c.getContext('2d'), width, height)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

function grain(rand, ctx, w, h, amount) {
  const img = ctx.getImageData(0, 0, w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const d = (rand() + rand() - 1) * amount
    for (let j = 0; j < 3; j++) img.data[i + j] += d
  }
  ctx.putImageData(img, 0, 0)
}

export function paving(road = false) {
  const rand = random(256)
  return paint(512, 512, (c, w, h) => {
    c.fillStyle = road ? '#777381' : '#62585c'
    c.fillRect(0, 0, w, h)
    if (!road)
      for (let y = 0; y < 8; y++)
        for (let x = -1; x < 4; x++) {
          const left = x * 128 + 64 * (y % 2),
            top = y * 64
          const val = Math.floor(rand() * 20) + 165
          c.fillStyle = 'rgb(' + val + ',' + (val - 6) + ',' + (val - 12) + ')'
          c.fillRect(left + 1, top + 1, 126, 62)
          c.fillStyle = '#ffead799'
          c.fillRect(left + 2, top + 1, 125, 1)
          c.fillStyle = '#3d34464c'
          c.fillRect(left + 1, top + 61, 126, 2)
          c.fillRect(left + 125, top + 2, 2, 60)
        }
    for (let i = 0; i < 680; i++) {
      const x = rand() * w,
        y = rand() * h,
        r = rand() ** 3 * 26 + 1
      c.fillStyle = rand() > 0.5 ? '#2a192b0b' : '#e7ebff0a'
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
    for (let i = 0; i < 5300; i++) {
      c.fillStyle = rand() > 0.5 ? '#22152430' : '#f3dbb830'
      c.fillRect(rand() * w, rand() * h, rand() * 3, rand() * 2)
    }
    grain(rand, c, w, h, road ? 67 : 26)
  })
}

export function radial() {
  const tex = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.24, '#ffffffaa')
    g.addColorStop(0.55, '#ffffff44')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping
  return tex
}

export async function atlases() {
  const loader = new T.TextureLoader()
  const names = ['town', 'carpentry', 'shops', 'skin', 'gallery', 'mural']
  const result = {}
  await Promise.all(
    names.map(async (key) => {
      const tex = await loader.loadAsync(asset(key + '.webp'))
      tex.colorSpace = T.SRGBColorSpace
      tex.wrapS = tex.wrapT = key === 'mural' ? T.ClampToEdgeWrapping : T.RepeatWrapping
      tex.anisotropy = 4
      result[key] = tex
    })
  )
  return result
}

// El alfa de los atlas de Brisa distingue el cristal del yeso. La segunda
// página de comercios se selecciona con el bit entero de la coordenada U.
export function materials(map, textures) {
  const uniforms = {
    gallery: { value: textures.gallery },
    flash: { value: 0 },
    rift: { value: new T.Vector3(0, 0, 0) },
    fire: { value: new T.Vector3(0, 0, 0) },
  }
  function city(kind, texture = textures[kind], vertexColors = true) {
    const panes = ['town', 'carpentry', 'shops', 'skin'].includes(kind)
    const mat = new T.MeshLambertMaterial({
      map: texture || null,
      vertexColors,
      side: kind === 'plain' ? T.FrontSide : T.DoubleSide,
      alphaTest: kind === 'carpentry' ? 0.18 : 0,
    })
    mat.customProgramCacheKey = () => kind
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        'varying vec3 worldPos;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        vec4 objectPos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          objectPos=instanceMatrix*objectPos;
        #endif
        worldPos=(modelMatrix*objectPos).xyz;
      `
        )
      shader.fragmentShader =
        `
        varying vec3 worldPos;
        uniform sampler2D gallery;
        uniform vec3 rift,fire;
        uniform float flash;
      ` + shader.fragmentShader
      if (kind === 'shops')
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        vec2 st=vMapUv;
        diffuseColor*=st.x>=1.?texture2D(gallery,st-vec2(1.,0.)):texture2D(map,st);
      `
        )
      if (kind === 'skin')
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        float band=floor(vMapUv.y/${map.courses}.);
        vec2 st=vec2(vMapUv.x,1.-(band+.984-.968*fract(vMapUv.y))/${map.skins}.);
        diffuseColor*=textureGrad(map,st,dFdx(vMapUv)/vec2(1.,${map.skins}.),dFdy(vMapUv)/vec2(1.,${map.skins}.));
      `
        )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 p=worldPos;
        float seed=fract(sin(dot(floor(p*vec3(.36,.31,.36)),vec3(24.67,72.32,58.8)))*4375.5);
        ${
          panes
            ? `
        float glass=1.-smoothstep(.46,.93,diffuseColor.a);
        float lit=smoothstep(.51,.6,seed);
        outgoingLight=mix(outgoingLight,outgoingLight*1.6+mix(vec3(.02,.041,.087),vec3(.81,.256,.052),lit),glass*.75);
        diffuseColor.a=1.;
        `
            : ''
        }
        vec3 toView=cameraPosition-p;
        float d2=dot(toView,toView);
        float occlusion=.72+.28*smoothstep(-.05,1.25,p.y);
        vec3 base=diffuseColor.rgb;
        ${
          kind === 'floor'
            ? `
          occlusion=1.;
          vec3 reflected=normalize(toView);
          float spec=pow(max(0.,dot(reflected,normalize(vec3(-1.,.12,-.53)))),18.);
          outgoingLight+=vec3(.38,.083,.012)*spec*base;
        `
            : ''
        }
        outgoingLight*=occlusion;
        outgoingLight+=base*vec3(1.,.38,.096)*flash/(.68+d2*.12);
        vec2 q=rift.xy-p.xz;
        outgoingLight+=base*vec3(1.35,.067,.009)*rift.z*max(0.,1.-p.y*.11)/(1.+dot(q,q)*.13);
        vec2 b=fire.xy-p.xz;
        outgoingLight+=base*vec3(1.,.22,.024)*fire.z/(.8+dot(b,b)*.52);
        #include <opaque_fragment>
      `
      )
    }
    return mat
  }
  return { city, uniforms }
}
