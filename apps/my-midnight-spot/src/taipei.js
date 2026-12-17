import { district } from './district.js'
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
  function tri(a, b, c, tint) {
    pos.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) rgb.push(tint.r, tint.g, tint.b)
  }
  return { face, box, mesh, tri }
}

export function taipei(scene, data, grid) {
  const rand = random(101)
  scene.fog = new T.FogExp2(0x554773, 0.00155)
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
    { box } = city
  // The map origin is the complex, the spire sits ~32 m east and south.
  const surroundings = new T.Group()
  surroundings.position.set(-6.3, 0, -6.4)
  district(surroundings, data, grid, batch, rand)
  scene.add(surroundings)
  // Eight flared sections, gold cornices, green glass, spire.
  box(0, 0, 0, 16, 23, 16, 0x225067, 0.71)
  for (let i=1;i<22;i++){
    const w=16.1-i*.2
    box(0,i,0,w,.22,w,i%4?0x5995a5:0xecc38b)
  }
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
}
