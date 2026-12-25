import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { director } from './src/director.js'
import { fireworks } from './src/show.js'
import { taipeiScore } from './src/taipei-score.js'
import { createShuffle } from './src/playlist.js'

const camera = new PerspectiveCamera(48, 9 / 16, .5, 1600)
camera.position.set(-106,86,-154)
camera.lookAt(0,55,0)
const advance=director(camera,()=>{})
const next=createShuffle(()=>.53)
const origin=new Vector3(0,55,0)
const previous=camera.position.clone()
let maxStep=0
for(let i=0;i<9;i++){
  for(const id of next()){
    for(let frame=0;frame<90;frame++){
      advance(id,frame/90,1/30,[.6,1,1.4][i%3])
      const distance=camera.position.distanceTo(previous)
      assert(distance<6 && distance>0)
      maxStep=Math.max(maxStep,distance)
      camera.updateMatrixWorld()
      const subject=origin.clone().project(camera)
      assert(Math.abs(subject.x)<.3 && Math.abs(subject.y)<.6)
      previous.copy(camera.position)
    }
  }
}
console.log('81 shots, 30 Hz, largest movement per step',maxStep)
for(const mobile of [true,false]){
  const scene=new Scene()
  const render=fireworks(scene,mobile,taipeiScore)
  let t=29.3
  for(let i=0;i<450;i++){
    if(i%5===0){
      render.bridge(t)
      t=[29.28,7.54,14.95,21.7][(i/5)%4]
    }
    const light=render(t,1/30)
    assert(light>=0 && light<=1)
    for(const obj of scene.children)assert(obj.geometry.drawRange.count<=obj.geometry.attributes.position.count)
    t+=1/30
  }
}
console.log('900 interrupted frames within particle buffers')
