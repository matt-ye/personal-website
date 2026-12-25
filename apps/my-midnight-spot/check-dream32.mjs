import assert from 'node:assert/strict'
import * as T from 'three'
import { destination } from './src/tour26.js'
import { batch } from './src/taipei.js'
import { fireworks } from './src/show.js'

const previous = await destination('dream',false,false,false,false,false,true)
assert.ok(!previous.data.dream)
for (const mobile of [true,false]) {
  const site = await destination('dream')
  assert.deepEqual(site.views, previous.views)
  assert.equal(site.data.dream.mall.length,33)
  const scene=new T.Scene()
  const render=fireworks(scene,mobile,site.score,0)
  const update=site.create(scene,site.data,mobile,new T.Texture(),batch)
  let cars, tris=0
  scene.traverse(obj=>{
    if(obj.isInstancedMesh&&obj.count===36) cars=obj
    if(obj.isMesh)tris+=(obj.geometry.index??obj.geometry.attributes.position).count*(obj.count??1)/3
  })
  assert.ok(cars)
  const at=t=>{
    update(t,render(t%32,.016),32,t,true,t%32,true)
    const m=new T.Matrix4()
    cars.getMatrixAt(0,m)
    const p=new T.Vector3().setFromMatrixPosition(m)
    assert.ok(Math.abs(Math.hypot(p.x,p.y-38.75)-12.5)<.0001)
    assert.ok(m.setPosition(0,0,0).equals(new T.Matrix4()))
    return p
  }
  const start=at(0)
  for(let i=1;i<64;i++)at(i/2)
  assert.ok(at(32).distanceTo(start)>2)
  assert.ok(at(900).distanceTo(start)<.0001)
  console.log({mobile,tris})
}
