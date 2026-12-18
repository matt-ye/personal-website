import * as T from 'three'

// Camera-facing quads, world-space wind. Keep the emitters tied to the live score.
export function smoke(scene, mobile, map, cues) {
  const limit = mobile ? 32 : 80
  const geometry = new T.InstancedBufferGeometry()
  const quad = new T.PlaneGeometry(1, 1)
  geometry.index = quad.index
  geometry.attributes = { ...quad.attributes }
  function stream(name) {
    const a = new T.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(
      T.DynamicDrawUsage,
    )
    geometry.setAttribute(name, a)
    return a
  }
  const center = stream('centerSize'),
    shade = stream('shade'),
    offset = stream('offsetAge')
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clouds: { value: map } },
      vertexShader: `
      attribute vec4 centerSize,shade,offsetAge;
      varying vec4 color;
      varying vec2 p,st;
      void main(){
        vec4 view=modelViewMatrix*vec4(centerSize.xyz,1.);
        color=shade;
        color.a*=smoothstep(5.,40.,-view.z);
        p=position.xy*2.;
        st=p*vec2(.18,.13)+offsetAge.xy;
        view.xy+=position.xy*vec2(1.26,.88)*centerSize.w;
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader: `
      uniform sampler2D clouds;
      varying vec4 color;
      varying vec2 p,st;
      void main(){
        float n=texture2D(clouds,st).r;
        float feather=1.-smoothstep(.02,1.,dot(p,p)+(.5-n)*.46);
        gl_FragColor=vec4(color.rgb,color.a*feather*smoothstep(.14,.76,n));
      }`,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -1
  scene.add(mesh)
  let fans = 0,
    jets = 0
  const sources = cues
    .filter(({ count }) => {
      if (count === 6) return false
      if (count === 7) return fans++ % (mobile ? 9 : 4) === 0
      return count >= 32 || !mobile || [0, 3, 5, 6].includes(jets++ % 8)
    })
    .map((cue, i) => ({
      cue,
      ray: cue.rays[0],
      large: cue.count >= 32,
      seed: (i * 0.618034) % 1,
      tint: new T.Color(cue.tint),
    }))
  const active = [],
    lights = []
  let carry = [],
    cut = 1
  function render(time, enabled, fade, dt) {
    cut += dt
    if (cut >= 0.65) carry.length = 0
    const blend = Math.min(1, cut / 0.65)
    active.length = 0
    mesh.visible = false
    if (!enabled) return
    lights.length = 0
    for (const s of sources) {
      s.age = time - s.cue.time
      if (s.age < 0 || s.age >= 5.6) continue
      if (s.age < 1.35) {
        s.energy = (s.large ? 1.3 : 0.49) * Math.min(1, s.age * 14) * Math.exp(-2.6 * s.age)
        lights.push(s)
      }
      s.gain = fade * blend
      if (s.age > 0.06 && s.gain) active.push(s)
    }
    for (const s of carry) {
      s.age += dt
      s.gain = s.initial * (1 - blend)
      if (s.age < 5.6) active.push(s)
    }
    // Most recent first for the budget, then draw the oldest first.
    active.sort((a, b) => a.age - b.age)
    let i = 0
    for (let j = Math.min(limit, active.length) - 1; j >= 0; j--) {
      const { age: a, ray, seed, large } = active[j]
      const spread = large ? 0 : 0.32 * (1 - Math.exp(-3 * a))
      const x = ray.x + spread * ray.vx + (3 + seed * 2) * a
      const y = ray.y + spread * ray.vy + (1.2 + seed) * a
      const z = ray.z + spread * ray.vz - 1.5 * a
      let r = 0.36,
        g = 0.37,
        b = 0.5
      for (const l of lights) {
        const d2 = (x - l.ray.x) ** 2 + (y - l.ray.y) ** 2 + (z - l.ray.z) ** 2
        const f = l.energy / (1 + d2 / 310)
        r += f * (0.13 + l.tint.r)
        g += f * (0.13 + l.tint.g)
        b += f * (0.13 + l.tint.b)
      }
      const opacity =
        active[j].gain *
        (large ? 0.52 : 0.36) *
        Math.min(1, (a - 0.06) * 2.8) *
        (1 - a / 5.6) ** 1.4
      center.setXYZW(i, x, y, z, (large ? 21 : 13) + a * (5 + seed * 2))
      offset.setXYZW(i, seed - 0.012 * a, seed * 11 + 0.02 * a, 0, 0)
      shade.setXYZW(i++, Math.min(1, r), Math.min(1, g), Math.min(1, b), opacity)
    }
    geometry.instanceCount = i
    mesh.visible = i > 0
    center.needsUpdate = offset.needsUpdate = shade.needsUpdate = true
  }
  render.bridge = () => {
    if (cut < 0.2) return
    carry = active.slice(0, limit).map((s) => ({ ...s, initial: s.gain }))
    cut = 0
  }
  render.clearBridge = () => {
    cut = 1
  }
  return render
}
