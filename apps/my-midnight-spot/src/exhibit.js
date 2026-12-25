import * as T from 'three'
import { OrbitControls } from './vendor/OrbitControls.js'
import { tower } from './tower.js'
import { tower as oldTower } from './tower12.js'
import { batch } from './taipei.js'
import { fireworks } from './show.js'
import { taipeiScore, duration } from './taipei-score.js'

const $ = (q) => document.querySelector(q),
  params = new URLSearchParams(location.search)
const en = params.has('en'),
  mobile = matchMedia('(max-width:720px),(pointer:coarse)').matches
const canvas = $('canvas'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(38, 1, 0.06, 1000)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
const controls = new OrbitControls(camera, canvas)
controls.enablePan = false
controls.minPolarAngle = 0.24
controls.maxPolarAngle = 1.96
controls.maxDistance = 280
controls.autoRotateSpeed = 1.35
let old = params.has('v12')
if (en) {
  document.documentElement.lang = 'en'
  $('#city').textContent = '← Xinyi'
  $('#city').href = './?en'
  $('#lang').textContent = '中文'
  $('#spin').textContent = '⟳ Orbit'
  $('#photo').textContent = 'Save PNG ↓'
  $('#alt').textContent = 'Focus'
  $('#tip').textContent = 'Drag to orbit · Pinch or scroll to zoom · Slide to change height'
}
const lang = new URLSearchParams(params)
if (en) lang.delete('en')
else lang.set('en', '')
$('#lang').href = '?' + lang
const structure = new T.Group()
scene.add(structure)
const particles = new T.Group()
scene.add(particles)
const sparks = fireworks(particles, mobile, taipeiScore)
let illuminate
function version() {
  structure.clear()
  illuminate = (old ? oldTower : tower)(structure, batch, mobile, sparks.trace)
  $('aside small').textContent = 'XINYI　/　MODEL ' + (old ? '12' : '13')
  $('#version').textContent = old ? 'V13 ⇄' : 'V12 ⇄'
  $('#version').title = en ? 'Compare with same camera' : '比較同鏡位'
}
version()
$('#version').onclick = () => {
  for (const mesh of structure.children) {
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  old = !old
  version()
  refresh()
}
const sky = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { day: { value: 1 } },
    vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 st; uniform float day;
 void main(){
 float glow=1.-smoothstep(0.,.76,length(st-vec2(.53,.47)));
 vec3 dark=mix(vec3(.021,.041,.093),vec3(.15,.245,.334),glow);
 vec3 light=mix(vec3(.678,.784,.81),vec3(.984,.973,.916),glow*.88+.12*(1.-st.y));
 gl_FragColor=vec4(mix(dark,light,day),1.);
 }`,
    depthTest: false,
    depthWrite: false,
  }),
)
sky.frustumCulled = false
sky.renderOrder = -100
scene.add(sky)
const podium = new T.Group()
for (const [r, y, h, c] of [
  [15, -1.3, 1.5, 0x344957],
  [15.06, -0.53, 0.09, 0xb99968],
  [14.6, -0.26, 0.5, 0x729295],
]) {
  const slice = new T.Mesh(
    new T.CylinderGeometry(r, r, h, 64),
    new T.MeshBasicMaterial({ color: c }),
  )
  slice.position.y = y
  podium.add(slice)
}
scene.add(podium)
const views = [
  [
    '全塔',
    'Tower',
    50,
    187,
    0.56,
    0.052,
    '從大圓章往上數，八個竹節上方還有一座較小的塔冠。',
    'Eight flared modules rise above the medallion, with a smaller crown above.',
  ],
  [
    '圓章',
    'Coin',
    22,
    27,
    0.25,
    0.15,
    '基座和第一個竹節相接，圓章的金屬邊緣向外突出。',
    'The medallion projects from the transition above the base.',
  ],
  [
    '三脊',
    'Corners',
    50,
    31,
    0.66,
    0.135,
    '看轉角的兩道內凹。旋轉模型，觀察三道凸脊如何交替受光。',
    'Rotate the tower to see the two notches between three ridges.',
  ],
  [
    '如意',
    'Ruyi',
    52,
    19,
    0.08,
    0.058,
    '水平收邊在立面中線下收，襯出金屬雙捲紋和圓墜。',
    'Look for two scrolls above the pendant at the centre of the facade.',
  ],
  [
    '塔冠',
    'Crown',
    91.6,
    39,
    0.59,
    0.085,
    '沿著層疊挑簷往上看，方形主柱上端有多圈環台和球帽。',
    'Follow the stacked eaves to the square mast, ring decks and rounded cap.',
  ],
]
let look = 0,
  mode = 0,
  time = 29.22,
  frame = 0,
  last = 0,
  dirty = true
function draw() {
  particles.visible = mode === 2
  const power = sparks(particles.visible ? time : -1, 0)
  illuminate(power, mode !== 0, mode === 0)
  // The archived viewer has no daylight parameter.
  if (old && mode === 0) {
    illuminate(0, true)
    structure.children[1].visible = false
  }
  renderer.render(scene, camera)
  dirty = false
}
function tick(now) {
  frame = 0
  const dt = last ? Math.min((now - last) / 1000, 0.09) : 0
  last = now
  if (mode === 2) {
    time = (time + dt) % duration
    dirty = true
  }
  if (controls.autoRotate) controls.update(dt)
  if (dirty) draw()
  if (controls.autoRotate || mode === 2) wake()
  else last = 0
}
function wake() {
  if (!frame) frame = requestAnimationFrame(tick)
}
function refresh() {
  dirty = true
  wake()
}
function buttons(parent, labels, handler) {
  labels.forEach(([zh, eng], i) => {
    const b = document.createElement('button')
    if (parent === 'nav') b.innerHTML = '<span>0' + (i + 1) + '</span>'
    b.append(en ? eng : zh)
    b.onclick = () => handler(i)
    $(parent).append(b)
  })
}
function mark(parent, i) {
  ;[...$(parent).children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
}
function light(i) {
  mode = i
  mark('#sky', i)
  document.body.classList.toggle('day', !i)
  sky.material.uniforms.day.value = i ? 0 : 1
  refresh()
}
function spin(on) {
  controls.autoRotate = on
  $('#spin').setAttribute('aria-pressed', String(on))
  refresh()
}
$('#spin').onclick = () => spin(!controls.autoRotate)
controls.addEventListener('start', () => spin(false))
controls.addEventListener('change', refresh)
// Fine positioning for keyboard users, even when the view is paused.
canvas.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  e.preventDefault()
  spin(false)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const delta = e.key === 'ArrowLeft' ? -1 : 1
    camera.position
      .sub(controls.target)
      .applyAxisAngle(new T.Vector3(0, 1, 0), (delta * Math.PI) / (e.shiftKey ? 18 : 360))
      .add(controls.target)
    controls.update()
  } else {
    const el = $('#height')
    el.value = Number(el.value) + (e.key === 'ArrowUp' ? 5 : -5)
    el.dispatchEvent(new Event('input'))
  }
  draw()
})
function altitude(y) {
  $('#height').value = Math.round(y * 5)
  $('output').textContent = Math.round(y * 5) + ' m'
  controls.minDistance = y < 25 ? 14 : y < 93 ? 11 : 6
}
function select(i) {
  look = i
  mark('nav', i)
  const [, , y, d, az, el, zh, eng] = views[i]
  $('#note').textContent = en ? eng : zh
  altitude(y)
  controls.target.set(0, y, 0)
  const phone = canvas.clientWidth <= 850 && canvas.clientHeight > 520
  const dist =
    d *
    (phone
      ? i === 0
        ? 1.12
        : i === 3
          ? 1.85
          : i === 4
            ? 1.03
            : 1.38
      : i === 0
        ? 1.1
        : i === 3
          ? 1.34
          : 1.07)
  camera.position.setFromSphericalCoords(dist, Math.PI / 2 - el, az).add(controls.target)
  controls.update()
  refresh()
}
$('#height').oninput = (e) => {
  const y = Number(e.target.value) / 5
  camera.position.y += y - controls.target.y
  controls.target.y = y
  altitude(y)
  controls.update()
  mark('nav', -1)
  refresh()
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const phone = w <= 850 && h > 520
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.55 : 2, 2000 / Math.max(w, h)))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.fov = phone ? 44 : 38
  camera.setViewOffset(
    w,
    h,
    phone ? 0 : -w * 0.073,
    phone ? Math.min(48, h * 0.068) : h * 0.044,
    w,
    h,
  )
  camera.updateProjectionMatrix()
  refresh()
}
buttons('nav', views, select)
buttons(
  '#sky',
  [
    ['日光', 'Day'],
    ['夜景', 'Night'],
    ['煙火', 'Show'],
  ],
  light,
)
$('#photo').onclick = () => {
  draw()
  canvas.toBlob((blob) => {
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'Taipei101-' + (look + 1) + '.png'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  })
}
resize()
window.addEventListener('resize', resize)
select(Math.min(4, Math.max(0, parseInt(params.get('view')) || 0)))
light(params.has('show') ? 2 : params.has('night') ? 1 : 0)
spin(params.has('spin') && !matchMedia('(prefers-reduced-motion:reduce)').matches)
draw()
