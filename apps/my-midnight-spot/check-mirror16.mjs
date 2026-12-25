import assert from 'node:assert/strict'
import * as T from 'three'
import { paneMirror, tower } from './src/tower.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'
for (const mobile of [true, false]) {
  const { texture, project } = paneMirror(mobile, [{ y: 0, top: 30, k: 0, b: 5 }])
  const { data, width, height } = texture.image
  const eye = new T.Vector3(0, 10, 15)
  const trace = { pos: [3, 10, 10], rgb: [1, 0, 0], count: 1, steps: 1, version: 1 }
  project(eye, trace)
  // Reflected point is (3,10,0), crossing z=5 at x=2.
  const at = (x, y) =>
    data[4 * (Math.floor((y * height) / 96) * width + Math.floor(((0.5 + x / 16) * width) / 2))]
  assert(at(2, 10) > 100)
  assert(!at(-2, 10))
  const version = texture.version
  project(eye, trace)
  assert.equal(texture.version, version)
  eye.x = -6
  project(eye, trace)
  assert(at(0, 10) > 100)
  project(eye, null)
  assert(!data.some(Boolean))
  const scene = new T.Scene()
  const score = fireworks(scene, mobile, taipeiScore)
  const model = new T.Group()
  tower(model, batch, mobile, score.trace)
  const panes = model.children[1],
    camera = new T.PerspectiveCamera()
  camera.position.set(38, 64, 55)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  panes.material.onBeforeCompile(shader)
  const pixels = shader.uniforms.mirrorMap.value.image.data
  for (const t of [7.35, 14.85, 17.85, -1]) {
    score(t)
    panes.onBeforeRender(null, null, camera)
    assert.equal(pixels.some(Boolean), t >= 0)
  }
  console.log({ mobile, bytes: pixels.length })
}
