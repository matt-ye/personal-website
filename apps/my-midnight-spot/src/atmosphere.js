import * as T from 'three'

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

export function nightSky(scene, map) {
  const uniforms = { clouds: { value: map }, wind: { value: 0 }, enabled: { value: true } }
  const sky = new T.Mesh(
    new T.SphereGeometry(1100, 48, 32),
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
    uniform sampler2D clouds;
    uniform float wind;
    uniform bool enabled;
    void main(){
      vec3 d=normalize(v-cameraPosition);
      float y=enabled?d.y:normalize(v).y;
      vec3 c=mix(vec3(.55,.31,.37),vec3(.085,.108,.24),smoothstep(-.1,.14,y));
      c=mix(c,vec3(.016,.035,.115),smoothstep(.07,.47,y));
      if(enabled){
        float haze=exp(-abs(y+.02)*13.);
        c+=vec3(.12,.076,.044)*haze;
        vec2 p=d.xz*.21/(max(y,0.)+.135);
        vec2 drift=wind*vec2(.004,-.0015);
        float n=texture2D(clouds,p-drift).r*.72+texture2D(clouds,3.1*p-2.6*drift).r*.28;
        float cover=smoothstep(.38,.74,n)*smoothstep(.002,.08,y);
        vec3 cloud=mix(vec3(.55,.30,.375),vec3(.124,.153,.29),smoothstep(.02,.34,y));
        c=mix(c,cloud,cover*.73);
      }
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  )
  scene.add(sky)
  scene.fog = new T.FogExp2(0x554773, 0.00155)
  return (clock, on) => {
    uniforms.wind.value = clock
    uniforms.enabled.value = on
    scene.fog.density = on ? 0.00135 : 0.00155
    scene.fog.color.setHex(on ? 0x69567f : 0x554773)
  }
}
