import * as T from 'three'
import { random } from './level.js'

// El cielo se proyecta sobre rayos del mundo. La corona del eclipse permanece
// sobre el campanario al girar y las nubes siguen deslizándose durante la partida.
export function makeSky(scene) {
  const rand = random(31),
    pixels = new Uint8Array(256 * 256)
  for (let i = 0; i < pixels.length; i++) pixels[i] = rand() * 256
  const noise = new T.DataTexture(pixels, 256, 256, T.RedFormat)
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.needsUpdate = true
  const sun = new T.Vector3(1, 0.54, 0.39).normalize()
  const uniforms = {
    noise: { value: noise },
    at: { value: 0 },
    dawn: { value: 0 },
    sun: { value: sun },
    sunset: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(160, 32, 12),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
    varying vec3 ray;
    void main() {
      ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    uniform sampler2D noise;
    uniform vec3 sun;
    uniform float dawn;
    uniform float sunset;
    uniform float at;
    varying vec3 ray;
    float n(vec2 p){return texture2D(noise,p/256.).r;}
    float clouds(vec2 p) {
      mat2 m=mat2(1.7,-1.23,1.23,1.7);
      float f=.48*n(p);p=m*p;
      f+=.25*n(p);p=m*p;
      f+=.135*n(p);p=m*p;
      f+=.078*n(p)+.045*n(m*p);
      return f;
    }
    void main() {
      vec3 d=normalize(ray);
      float h=max(0.,d.y);
      float radius=length(d-sun);
      vec3 col=mix(vec3(1.,.51,.21),vec3(.87,.175,.094),smoothstep(.0,.36,h));
      col=mix(col,vec3(.14,.059,.19),smoothstep(.23,.94,h));
      col+=vec3(.56,.39,.09)*exp(-radius*3.);
      vec2 uv=d.xz/(h+.125)*vec2(4.,6.)+vec2(.031*at,0.);
      float shape=clouds(uv+2.7*clouds(uv*.78+.015*at))+.17*h;
      float edge=smoothstep(.45,.64,shape);
      vec3 smoke=mix(vec3(.64,.126,.095),vec3(.091,.036,.13),smoothstep(.4,.72,shape+.06*h));
      // Durante el primer tardeo se van apagando las últimas nubes doradas.
      col=mix(col,mix(vec3(1.,.72,.34),vec3(.38,.25,.58),smoothstep(.05,.81,h)),sunset);
      smoke+=sunset*vec3(.22,.15,.22);
      col=mix(col,smoke,edge);
      col+=vec3(.98,.335,.078)*pow(1.-abs(edge*2.-1.),3.)*(.23+.72*exp(-radius*2.9));
      float a=atan(d.z-sun.z,d.y-sun.y);
      float arc=radius-.101;
      float flare=.62+.52*n(vec2(12.*a,at*.73))+.33*n(vec2(a*47.,at*.9));
      col+=vec3(1.07,.42,.092)*exp(-abs(arc)*28.)*flare;
      col+=vec3(.95,.74,.44)*exp(-abs(arc)*152.);
      col+=vec3(.63,.145,.035)*exp(-radius*3.)*flare;
      vec3 eclipse=mix(vec3(.087,.029,.064),vec3(.63,.087,.045),pow(min(1.,radius/.1),9.));
      col=mix(eclipse,col,smoothstep(.097,.101,radius));
      col+=sunset*vec3(1.3,1.,.53)*(1.-smoothstep(.08,.14,radius));
      col=mix(col,vec3(.86,.34,.19),.54*(1.-smoothstep(.0,.12,h)));
      if (dawn>0.) {
        vec3 morning=mix(vec3(1.,.82,.58),vec3(.16,.56,.91),smoothstep(.0,.68,h));
        morning=mix(morning,vec3(1.,.96,.89),edge*.64);
        morning+=vec3(1.,.95,.68)*exp(-9.*radius);
        col=mix(col,morning,smoothstep(.04,.98,dawn));
      }
      gl_FragColor=vec4(col,1.);
    }`,
    })
  )
  // El cielo ocupa sólo los píxeles que dejan libres los objetos opacos.
  sky.renderOrder = 8
  scene.add(sky)
  const count = 750,
    xyz = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    xyz.set([rand() * 42, rand() * 20, rand() * 42], i * 3)
    rgb.set([1, 0.25 + rand() * 0.63, rand() * 0.24], i * 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
  const ash = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
    uniform float at;
    varying vec3 tint;
    void main(){
      vec3 p=position+vec3(-at*.81+sin(position.x+at),at*(.56+.25*color.g),at*.37+cos(position.z+at*.75));
      p=mod(p-cameraPosition,vec3(42.,20.,42.))-vec3(21.,10.,21.);
      vec4 mv=viewMatrix*vec4(p+cameraPosition,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(23./max(.01,-mv.z),1.2,5.);
      tint=color*(.6+.4*sin(at*3.+position.x*5.))*(1.-smoothstep(12.,20.,length(p)));
    }`,
      fragmentShader: `
    varying vec3 tint;
    void main(){gl_FragColor=vec4(tint,1.);}
    `,
    })
  )
  ash.frustumCulled = false
  scene.add(ash)
  return (camera, time, dawn, sunset = 0) => {
    uniforms.at.value = time
    uniforms.dawn.value = dawn
    uniforms.sunset.value = sunset
    ash.visible = dawn < 0.75
    sky.position.copy(camera.position)
  }
}
