import { Triangle, Vector3, Ray } from 'three'
import { tradeRoof } from './drone.js'

// Non-indexed static city batches only. Share the renderer's vertex arrays.
// A cell stores pairs of (batch, vertex offset), not Triangle objects.
const cell = (x) => Math.floor(x / 3)
const key = (x, z) => x + z * 4096
export function createContact(scene, data, grid) {
  const [ox, oz] = data.origin ?? [6.3, 6.4]
  const radius = data.eda?600:data.dadao?765:data.lake?1850:data.extended ? 850 : 360
  const bound = Math.ceil(radius / 3) + 2
  const bins = new Map(),
    tri = new Triangle()
  const { a, b, c } = tri
  function read(m, k) {
    a.fromArray(m.v, k).add(m.o)
    b.fromArray(m.v, k + 3).add(m.o)
    c.fromArray(m.v, k + 6).add(m.o)
  }
  scene.updateMatrixWorld(true)
  scene.traverse((obj) => {
    const kind = obj.userData.contact
    if (!kind) return
    const mesh = {
      kind,
      v: obj.geometry.attributes.position.array,
      o: new Vector3().setFromMatrixPosition(obj.matrixWorld),
    }
    for (let k = 0; k < mesh.v.length; k += 9) {
      read(mesh, k)
      // The tour floor is already enforced by the river altitude limit.
      if (data.tour && !data.eda && Math.max(a.y,b.y,c.y) <= 0) continue
      const left = cell(Math.min(a.x, b.x, c.x)),
        right = cell(Math.max(a.x, b.x, c.x))
      const top = cell(Math.min(a.z, b.z, c.z)),
        bottom = cell(Math.max(a.z, b.z, c.z))
      if (left > bound || right < -bound || top > bound || bottom < -bound) continue
      for (let x = left; x <= right; x++)
        for (let z = top; z <= bottom; z++) {
          const id = key(x, z)
          let list = bins.get(id)
          if (!list) bins.set(id, (list = []))
          list.push(mesh, k)
        }
    }
  })
  const near = new Vector3(),
    hit = new Vector3()
  function distance(p, r = 3) {
    let best = r * r,
      found = false
    for (let x = cell(p.x - r); x <= cell(p.x + r); x++)
      for (let z = cell(p.z - r); z <= cell(p.z + r); z++) {
        const list = bins.get(key(x, z))
        if (!list) continue
        for (let i = 0; i < list.length; i += 2) {
          const m = list[i],
            k = list[i + 1],
            v = m.v
          const y = p.y - m.o.y
          if (
            y + r < Math.min(v[k + 1], v[k + 4], v[k + 7]) ||
            y - r > Math.max(v[k + 1], v[k + 4], v[k + 7])
          )
            continue
          read(m, k)
          if (
            p.x + r < Math.min(a.x, b.x, c.x) ||
            p.x - r > Math.max(a.x, b.x, c.x) ||
            p.z + r < Math.min(a.z, b.z, c.z) ||
            p.z - r > Math.max(a.z, b.z, c.z)
          )
            continue
          tri.closestPointToPoint(p, hit)
          const d = p.distanceToSquared(hit)
          if (d <= best) {
            best = d
            near.copy(hit)
            found = true
          }
        }
      }
    return found ? Math.sqrt(best) : Infinity
  }
  // Keep each substep shorter than half the radius; project out along
  // the actual face/edge normal. Re-check corners before accepting a step.
  const step = new Vector3(),
    candidate = new Vector3(),
    push = new Vector3()
  function move(from, to, r = 0.16) {
    r = Math.max(0.01, r)
    const len = Math.hypot(to.x, to.z)
    if (len > radius) {
      to.x *= radius / len
      to.z *= radius / len
    }
    to.y = Math.min(230, data.river && !data.eda ? Math.max(r + 0.08, to.y) : to.y)
    const n = Math.ceil(from.distanceTo(to) / (r * 0.48))
    if (!n) return to
    step.subVectors(to, from).divideScalar(n)
    to.copy(from)
    for (let i = 0; i < n; i++) {
      candidate.copy(to).add(step)
      if(data.ground)candidate.y=Math.max(candidate.y,data.ground(candidate.x,candidate.z)+r)
      let ok = false
      for (let j = 0; j < 5; j++) {
        const d = distance(candidate, r)
        if (d >= r) {
          ok = true
          break
        }
        if (d < 1e-6) break
        push.subVectors(candidate, near).multiplyScalar((r - d + 0.0001) / d)
        candidate.add(push)
      }
      if (!ok) break
      to.copy(candidate)
    }
    return to
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0))
  // Orbit cameras can be dragged into terrain. A roof above the camera is
  // solid here, except for covered walkways with a traversable interior.
  function spawn(p) {
    if(data.ground)p.y=Math.max(Math.min(p.y,230),data.ground(p.x,p.z)+.6)
    if (data.river && !data.eda) p.y = Math.max(p.y, 0.3)
    const list = bins.get(key(cell(p.x), cell(p.z)))
    if (!list) return p
    ray.origin.set(p.x, 250, p.z)
    for (let i = 0; i < list.length; i += 2) {
      if (list[i].kind === 'bridge') continue
      if (list[i].kind === 'arch85' && p.y>27 && p.y<70) {
        const [cx,cz,angle]=data.area.tower
        if(Math.abs((p.x-cx)*Math.cos(angle)-(p.z-cz)*Math.sin(angle))<9.6) continue
      }
      read(list[i], list[i + 1])
      if (ray.intersectTriangle(a, b, c, false, hit)) p.y = Math.max(p.y, hit.y + 0.18)
    }
    while (p.y < 230 && distance(p, 0.16) < 0.16) p.y += 0.18
    return p
  }
  function flat(x, z) {
    const list = bins.get(key(cell(x), cell(z)))
    if (!list) return null
    ray.origin.set(x, 250, z)
    let y = -Infinity,
      valid = false
    for (let i = 0; i < list.length; i += 2) {
      const mesh = list[i]
      read(mesh, list[i + 1])
      if (ray.intersectTriangle(a, b, c, false, hit) && hit.y > y) {
        y = a.y === b.y && b.y === c.y ? a.y : hit.y
        valid = mesh.kind === 'building' && a.y === b.y && a.y === c.y
      }
    }
    return valid ? y : null
  }
  const probe = new Vector3()
  function roof(p) {
    const y = flat(p.x, p.z)
    if (y === null || p.y < y + 0.05) return null
    for (let j = 0; j < 8; j++) {
      const t = (j * Math.PI) / 4
      if (flat(p.x + 0.48 * Math.cos(t), p.z + 0.48 * Math.sin(t)) !== y) return null
    }
    // Check vertical parapets as well as the support under the landing feet.
    if (distance(probe.set(p.x, y + 0.24, p.z), 0.22) < 0.22) return null
    const target = new Vector3(p.x, y + 0.051, p.z)
    target.name = '自選屋頂'
    return target
  }
  const sites = data.river ? [] : [Object.assign(tradeRoof(grid), { name: '世貿一館' })]
  const candidates = []
  for (const [height, , ring] of data.buildings) {
    if (height < (data.river ? 10 : 21)) continue
    const p = new Vector3(0, 240, 0)
    for (const [x, z] of ring) {
      p.x += x
      p.z += z
    }
    p.x = p.x / (5 * ring.length) - ox
    p.z = p.z / (5 * ring.length) - oz
    if (Math.hypot(p.x, p.z) < (data.river ? 310 : 110)) candidates.push(p)
  }
  // Sample flat, upward-facing spans in the static miniature. The same
  // footprint and overhead clearance tests as surveyed rooftops still apply.
  if (data.tour && data.outline) {
    const v = data.outline
    for (let k = 0; k < v.length; k += 9) {
      if (v[k+1] < 6 || v[k+1] !== v[k+4] || v[k+1] !== v[k+7]) continue
      const area = Math.abs((v[k+3]-v[k])*(v[k+8]-v[k+2])-(v[k+6]-v[k])*(v[k+5]-v[k+2]))
      if (area < 16) continue
      const x = (v[k]+v[k+3]+v[k+6])/3, z = (v[k+2]+v[k+5]+v[k+8])/3
      if (Math.hypot(x,z) < 145) candidates.push(new Vector3(x,240,z))
    }
  }
  candidates.sort((a, b) => a.lengthSq() - b.lengthSq())
  for (const p of candidates) {
    if (sites.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 26)) continue
    const target = roof(p)
    if (!target) continue
    target.name =
      ((data.harbor ? p.x+2*p.z : p.x) > 0 ? '東' : '西') +
      ((data.harbor ? p.z-2*p.x : p.z) > 0 ? '南' : '北') +
      ' ' +
      String.fromCharCode((data.river ? 65 : 64) + sites.length)
    sites.push(target)
    if (sites.length === 8) break
  }
  return { distance, move, roof, sites, spawn }
}
