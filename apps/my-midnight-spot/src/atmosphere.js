import * as T from 'three'
import { starField, coverGLSL } from './sky14.js'

// Periodic value noise. Bake the octaves once, share the single channel with smoke.
export function cloudMap() {
  const n = 256,
    sum = new Float32Array(n * n)
  let seed = 101
  const smooth = (t) => t * t * (3 - 2 * t)
  for (let cells = 4, weight = 0.46; cells <= 128; cells *= 2, weight *= 0.62) {
    const grid = Float32Array.from({ length: cells * cells }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296 - 0.5
    })
    const at = (i, j) => grid[(j % cells) * cells + (i % cells)]
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x * cells) / n,
          v = (y * cells) / n,
          i = Math.floor(u),
          j = Math.floor(v)
        const a = smooth(u - i),
          b = smooth(v - j)
        sum[y * n + x] +=
          weight *
          ((1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) +
            b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1)))
      }
  }
  const map = new T.DataTexture(
    Uint8Array.from(sum, (x) => T.MathUtils.clamp(128 + 310 * x, 0, 255)),
    n,
    n,
    T.RedFormat,
  )
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function nightSky(scene, map, radius=1100) {
  const uniforms = {
    clouds: { value: map },
    wind: { value: 0 },
    enabled: { value: true },
    mode: { value: 1 },
  }
  const { points, bright, total } = starField(uniforms)
  const sky = new T.Mesh(
    new T.SphereGeometry(radius, 48, 32),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 v;
    void main(){
      v=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `varying vec3 v;
    ${coverGLSL}
    uniform int mode;
    uniform bool enabled;
    void main(){
      vec3 d=normalize(v-cameraPosition);
      if(mode!=0){
        float y=max(d.y,0.);
        float glow=exp(-10.*y);
        vec3 c=mix(vec3(.009,.019,.061),vec3(.046,.078,.15),exp(-4.*y));
        c+=glow*(mode==1?vec3(.126,.119,.144):vec3(.075,.082,.108));
        if(enabled){
          vec3 cloud=mix(vec3(.19,.213,.285),vec3(.067,.099,.159),smoothstep(.0,.38,y));
          c=mix(c,cloud,cloudCover(d)*(mode==1?.71:.33));
        }
        gl_FragColor=vec4(c,1.);
        return;
      }
      float y=enabled?d.y:normalize(v).y;
      vec3 c=mix(vec3(.55,.31,.37),vec3(.085,.108,.24),smoothstep(-.1,.14,y));
      c=mix(c,vec3(.016,.035,.115),smoothstep(.07,.47,y));
      if(enabled){
        float haze=exp(-abs(y+.02)*13.);
        c+=vec3(.12,.076,.044)*haze;
        float cover=cloudCover(d);
        vec3 cloud=mix(vec3(.55,.30,.375),vec3(.124,.153,.29),smoothstep(.02,.34,y));
        c=mix(c,cloud,cover*.73);
      }
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  )
  sky.renderOrder = -20
  scene.add(sky, points)
  scene.fog = new T.FogExp2(0x554773, 0.00155)
  return (clock, on, style) => {
    const mode = style === 'dusk' ? 0 : style === 'stars' ? 2 : 1
    uniforms.mode.value = mode
    points.visible = mode !== 0
    points.geometry.setDrawRange(0, mode === 1 ? bright : total)
    uniforms.wind.value = clock
    uniforms.enabled.value = on
    scene.fog.density = mode ? (mode === 1 ? 0.00118 : 0.00097) : on ? 0.00135 : 0.00155
    scene.fog.color.setHex(mode ? (mode === 1 ? 0x2c324b : 0x1f2941) : on ? 0x69567f : 0x554773)
  }
}
