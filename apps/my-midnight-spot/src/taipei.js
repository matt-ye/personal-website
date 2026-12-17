import * as T from 'three'

export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// Collect the static faces into one draw per block and detail tier.
function batch() {
  const pos = [],
    rgb = []
  function face(a, b, c, d, color) {
    const tint = new T.Color(color)
    for (const v of [a, b, c, c, d, a]) {
      pos.push(...v)
      rgb.push(tint.r, tint.g, tint.b)
    }
  }
  function box(x, y, z, w, h, d, color, flare = 1) {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    const ring = (s, Y) => corners.map(([i, j]) => [x + (i * w * s) / 2, Y, z + (j * d * s) / 2])
    const a = ring(1, y),
      b = ring(flare, y + h)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      face(a[i], a[j], b[j], b[i], new T.Color(color).multiplyScalar([0.48, 0.82, 1, 0.58][i]))
    }
    face(...b, new T.Color(color).multiplyScalar(1.45))
  }
  function mesh() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  }
  return { face, box, mesh }
}

export function taipei(scene) {
  const rand = random(101)
  scene.fog = new T.FogExp2(0x64527d, 0.00194)
  const sky = new T.Mesh(
    new T.SphereGeometry(1100, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 v;void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;
      void main(){
        float y=normalize(v).y;
        vec3 c=mix(vec3(.69,.38,.46),vec3(.14,.15,.34),smoothstep(-.1,.14,y));
        gl_FragColor=vec4(mix(c,vec3(.016,.035,.115),smoothstep(.07,.47,y)),1.);
      }`,
    }),
  )
  scene.add(sky)
  const stars = []
  for (let i = 0; i < 4600; i++) {
    const a = rand() * 6.283
    stars.push(700 * Math.sin(a), rand() * 600, 700 * Math.cos(a))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  scene.add(
    new T.Points(
      g,
      new T.PointsMaterial({ size: 1.6, sizeAttenuation: false, fog: false, color: 0xacacda }),
    ),
  )
  const city = batch(),
    { box, face } = city
  for (let k = 0; k < 3; k++) {
    const r = 410 + k * 100
    let prev
    for (let i = 0; i <= 180; i++) {
      const a = (i * Math.PI) / 90
      const p = [
        r * Math.sin(a),
        28 + k * 23 + 16 * Math.sin(6 * a + k) + 9 * Math.sin(13 * a) + rand() * 8,
        r * Math.cos(a),
      ]
      if (prev)
        face(prev, p, [p[0], -10, p[2]], [prev[0], -10, prev[2]], [0x141933, 0x32274a, 0x473557][k])
      prev = p
    }
  }
  box(0, -2, 0, 830, 2, 830, 0x0a1226)
  for (let i = -12; i <= 12; i++) {
    const t = i * 30 + 15
    box(t, 0.02, 0, 4, 0.02, 760, 0x353044)
    box(0, 0.02, t, 760, 0.02, 4, 0x353044)
    for (let j = -60; j < 61; j++) {
      box(t + 1.55, 0.26, j * 6, 0.32, 0.27, 0.55, rand() < 0.3 ? 0xff8852 : 0xffd199)
      box(j * 6, 0.26, t - 1.55, 0.55, 0.27, 0.32, 0xffbd75)
    }
  }
  // Eight flared sections, gold cornices, green glass, spire.
  box(0, 0, 0, 16, 23, 16, 0x225067, 0.71)
  for (let i = 0; i < 8; i++) {
    const y = 23 + i * 7.4
    box(0, y, 0, 10, 7.4, 10, 0x147879, 1.26)
    for (let j = 1; j <= 6; j++) {
      const w = 10.14 + j * 0.36
      box(0, y + j, 0, w, 0.24, w, j % 3 ? 0x78dac5 : 0xffeda8)
    }
    box(0, y + 7, 0, 13, 0.5, 13, 0xffc064)
    for (const x of [-1, 1]) for (const z of [-1, 1]) box(x * 5.1, y, z * 5.1, 0.42, 7.4, 0.42, 0xffde91)
  }
  box(0, 82.2, 0, 6, 5, 6, 0x57bcb7, 0.76)
  box(0, 87, 0, 4, 3, 4, 0xffce7e, 0.63)
  box(0, 90, 0, 0.88, 11, 0.88, 0xffe2ab, 0.3)
  box(0, 101, 0, 0.85, 0.85, 0.85, 0xff4942)
  scene.add(city.mesh())
  for (let u = -4; u <= 4; u++)
    for (let v = -4; v <= 4; v++) {
      const lod = new T.LOD(),
        shell = batch(),
        detail = batch()
      lod.position.set(u * 90, 0, v * 90)
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const X = u * 3 + a,
            Z = v * 3 + b
          if (!X && !Z) continue
          for (const i of [-6, 6])
            for (const j of [-6, 6]) {
              const x = a * 30 + i,
                z = b * 30 + j
              const h = 2 + rand() ** 3 * (Math.hypot(X, Z) < 4 ? 32 : 17)
              const w = 7 + rand() * 4
              shell.box(
                x,
                0,
                z,
                w,
                h,
                w,
                [0x15223c, 0x253457, 0x202038, 0x293253][Math.floor(rand() * 4)],
              )
              // A sparse strip of lights remains visible past the detail cutoff.
              if (h > 5) {
                for (const s of [-1, 1]) {
                  const y = h - 2
                  shell.box(x, y, z + (s * w) / 2, 3, 0.47, 0.14, 0xfca868)
                  shell.box(x + (s * w) / 2, y, z, 0.14, 0.47, 3, 0x93cfe8)
                }
              }
              if (Math.abs(u) > 3 || Math.abs(v) > 3) continue
              detail.box(x, h, z, w * 0.5, 1, w * 0.55, 0x35415c)
              for (let y = 1; y < h - 0.4; y += 1.65)
                for (let n = -2; n <= 2; n++)
                  for (const s of [-1, 1]) {
                    const col = rand() < 0.55 ? 0xffce84 : 0x91c6ec
                    const l = w * n * 0.18
                    if (rand() < 0.32)
                      detail.face(
                        [x + l - 0.5, y, z + (s * w) / 2],
                        [x + l + 0.5, y, z + (s * w) / 2],
                        [x + l + 0.5, y + 0.52, z + (s * w) / 2],
                        [x + l - 0.5, y + 0.52, z + (s * w) / 2],
                        col,
                      )
                    if (rand() < 0.32)
                      detail.face(
                        [x + (s * w) / 2, y, z + l - 0.5],
                        [x + (s * w) / 2, y, z + l + 0.5],
                        [x + (s * w) / 2, y + 0.5, z + l + 0.5],
                        [x + (s * w) / 2, y + 0.5, z + l - 0.5],
                        col,
                      )
                  }
            }
        }
      const base = shell.mesh()
      base.position.copy(lod.position)
      scene.add(base)
      if (Math.abs(u) <= 3 && Math.abs(v) <= 3) {
        const windows = detail.mesh()
        windows.material.polygonOffset = true
        windows.material.polygonOffsetFactor = -1
        windows.material.polygonOffsetUnits = -2
        lod.addLevel(windows, 0)
        if (!new URLSearchParams(location.search).has('full')) lod.addLevel(new T.Group(), 260, 0.08)
        scene.add(lod)
      }
    }
}
