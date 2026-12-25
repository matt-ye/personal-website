const extent = data => data.dadao?910:data.lake?1900:data.extended ? 920 : 440
const side = 1024

// Cache the city once on entering flight. Scene unit = 5 m, north = -Z.
function baseMap(data) {
  const edge=extent(data)
  const image = document.createElement('canvas')
  image.width = image.height = side
  const g = image.getContext('2d')
  g.translate(side / 2, side / 2)
  g.scale(side / (edge * 2), side / (edge * 2))
  g.fillStyle = '#101828'
  g.fillRect(-edge, -edge, 2 * edge, 2 * edge)
  const [ox, oz] = data.origin ?? [6.3, 6.4]
  function path(points) {
    g.beginPath()
    for (const [east, south] of points) g.lineTo(east / 5 - ox, south / 5 - oz)
  }
  if(data.lake){
    g.fillStyle='#25423b'
    g.fillRect(-edge,-edge,edge*2,edge*2)
    for(const ring of [data.lake.lake,...data.lake.islands]){
      g.fillStyle=ring===data.lake.lake?'#132542':'#387767'
      g.beginPath()
      for(const [x,z] of ring)g.lineTo(x,z)
      g.fill()
    }
  }
  if (data.river) {
    g.fillStyle = '#283546'
    for (const [ring] of data.banks) {
      path(ring)
      g.fill()
    }
  }
  g.fillStyle = '#204346'
  for (const park of data.parks) {
    path(park)
    g.fill()
  }
  g.fillStyle = '#233348'
  for (const [, , polygon] of data.buildings) {
    path(polygon)
    g.fill()
  }
  for (const [rank, points] of data.roads) {
    path(points)
    g.lineWidth = rank >= 3 ? 4 : 1.6
    g.strokeStyle = rank >= 3 ? '#5b748b' : '#34465b'
    g.stroke()
  }
  for (const line of data.bridgeWays ?? []) {
    path(line)
    g.strokeStyle = '#ffda92'
    g.lineWidth = 3.4
    g.stroke()
  }
  // Project the static model once, when the pilot opens the map.
  const v=data.outline
  if(v) for(let i=0;i<v.length;i+=9){
    const y=v[i+1]
    if(y<0 || y!==v[i+4] || y!==v[i+7]) continue
    g.fillStyle=y>6?'#537e87':y>1?'#375366':'#202e40'
    g.beginPath()
    g.moveTo(v[i],v[i+2])
    g.lineTo(v[i+3],v[i+5])
    g.lineTo(v[i+6],v[i+8])
    g.fill()
  }
  return image
}

export function miniMap({ $, en, data, sites, select }) {
  const host = $('#miniMap')
  if (!host?.querySelector) return () => {}
  host.innerHTML = `
  <style>
    #miniMap {position:absolute;right:3%;top:14%;width:clamp(72px,35%,114px);
      background:#0d1727ee;pointer-events:auto;border:1px solid #8597ae91}
    #miniMap.open {width:min(94%,310px)}
    #miniMap button {width:100%;padding:0;background:none;border:0;display:block}
    #miniMap canvas {width:100%;height:auto;touch-action:manipulation}
    #mapTarget {display:block;color:#ffe4a4;font-size:11px;line-height:20px;
      overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}
    #roofPicker {width:100%;font-size:14px;display:block;background:#142234}
    #miniMap:not(.open) #roofPicker,#miniMap.open #mapTarget {display:none}
  </style>
  <button id="mapToggle" aria-expanded="false" aria-controls="roofPicker">
    <canvas aria-hidden="true"></canvas><span id="mapTarget"></span>
  </button>
  <select id="roofPicker"></select>`
  const button = $('#mapToggle')
  const target = $('#mapTarget')
  const picker = $('#roofPicker')
  const canvas = host.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const sitesLabel = en ? 'Select a landing site' : '選擇降落地點'
  const free = en ? 'Below drone' : '機身正下方'
  picker.setAttribute('aria-label', sitesLabel)
  picker.add(new Option(free, '-1'))
  function name(site, i) {
    if (en) return site.nameEn || (!data.river && i === 0 ? 'TWTC' : 'Roof ' + (i + 1))
    return site.name || '屋頂 ' + (i + 1)
  }
  const pins = sites.map((site, i) => {
    picker.add(new Option(i + 1 + ' · ' + name(site, i) + ' · ' + Math.round(site.y * (data.tour ? 2 : 5)) + ' m', i))
    return { site, x: 0, y: 0 }
  })
  let expanded = false,
    background,
    selected,
    x,
    z,
    angle,
    next = 0
  function resize(open) {
    expanded = open
    host.classList.toggle('open', open)
    button.setAttribute('aria-expanded', String(open))
    canvas.width = open ? 576 : 192
    canvas.height = open ? 428 : 192
    if (background) draw()
  }
  resize(false)
  function choose(site) {
    select(site)
    // The flight controller rejects retargeting during approach and takeoff.
    picker.value = String(sites.indexOf(selected))
    resize(false)
    button.focus({ preventScroll: true })
  }
  picker.onchange = () => choose(sites[Number(picker.value)] || null)
  button.onclick = (e) => {
    if (expanded && e.detail && e.target === canvas) {
      const rect = canvas.getBoundingClientRect()
      let nearest,
        distance = 19
      for (const pin of pins) {
        const d = Math.hypot(
          e.clientX - rect.left - (pin.x * rect.width) / canvas.width,
          e.clientY - rect.top - (pin.y * rect.height) / canvas.height,
        )
        if (d < distance) {
          nearest = pin.site
          distance = d
        }
      }
      if (nearest) return choose(nearest)
    }
    resize(!expanded)
  }
  host.onkeydown = (e) => {
    if (e.key === 'Escape') resize(false)
  }

  function draw() {
    const edge=extent(data)
    const w = canvas.width,
      h = canvas.height
    // Keep 101, the aircraft and the destination in frame, even near the city edge.
    let minX = Math.min(x, 0),
      maxX = Math.max(x, 0)
    let minZ = Math.min(z, 0),
      maxZ = Math.max(z, 0)
    for (const { site } of pins)
      if (expanded || site === selected) {
        minX = Math.min(minX, site.x)
        minZ = Math.min(minZ, site.z)
        maxX = Math.max(maxX, site.x)
        maxZ = Math.max(maxZ, site.z)
      }
    if(data.dadao&&expanded){minX=Math.min(minX,-415);maxZ=Math.max(maxZ,430)}
    if(data.lake && expanded){
      minX=Math.min(minX,-610);maxX=Math.max(maxX,1600)
      minZ=Math.min(minZ,-500);maxZ=Math.max(maxZ,1770)
    }
    if(data.extended && expanded){
      minX=Math.min(minX,-265)
      maxZ=Math.max(maxZ,700)
    }
    const scale = Math.min(
      (w - 68) / Math.max(95, maxX - minX),
      (h - 68) / Math.max(95, maxZ - minZ),
    )
    const ox = w / 2 - ((minX + maxX) * scale) / 2
    const oz = h / 2 - ((minZ + maxZ) * scale) / 2
    ctx.fillStyle = '#101828'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(
      background,
      ox - edge * scale,
      oz - edge * scale,
      2 * edge * scale,
      2 * edge * scale,
    )
    ctx.font = 'bold 21px system-ui'
    ctx.textAlign = 'center'
    ctx.lineWidth = 5
    ctx.strokeStyle = '#0d1727'
    function label(text, a, b, color) {
      ctx.strokeText(text, a, b)
      ctx.fillStyle = color
      ctx.fillText(text, a, b)
    }
    label(data.dadao?'N↙':data.harbor ? 'N↗' : 'N', data.harbor||data.dadao ? 26 : 16, 24, '#f6f8ff')
    label(expanded ? '−' : '+', w - 16, 24, '#f6f8ff')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(ox - 4, oz - 4, 8, 8)
    label(data.tour ? '◆' : data.river ? (en ? 'BR' : '橋') : '101', ox, oz + 25, '#ffffff')
    if(data.dadao&&expanded) label(en?'Taipei Br.':'台北橋',ox-350*scale,oz+192*scale,'#ffcc81')
    if(data.lake&&expanded){
      for(const [name,a,b] of data.lake.terminals){
        if(name==='朝霧碼頭')continue
        const title=en?({'水社碼頭':'Shuishe','玄光碼頭':'Xuanguang','伊達紹碼頭':'Ita Thao'})[name]:name.slice(0,-2)
        label(title,ox+a*scale,oz+b*scale-18,'#ffd881')
      }
    }
    if(data.extended) for(const [name,a,b] of [['85',-58,678],[en?'Port':'旅',-239,398]]){
      label(name,ox+a*scale,oz+b*scale,'#ffd881')
    }
    pins.forEach((pin, i) => {
      const active = selected === pin.site
      if (!expanded && !active) return
      pin.x = ox + pin.site.x * scale
      pin.y = oz + pin.site.z * scale
      ctx.beginPath()
      ctx.arc(pin.x, pin.y, expanded ? 17 : 9, 0, Math.PI * 2)
      ctx.fillStyle = active ? '#ffcb6b' : '#c4d9f5'
      ctx.stroke()
      ctx.fill()
      if (expanded) {
        ctx.fillStyle = '#0d1727'
        ctx.fillText(i + 1, pin.x, pin.y + 7)
      }
    })
    ctx.save()
    ctx.translate(ox + x * scale, oz + z * scale)
    ctx.rotate(-angle)
    ctx.beginPath()
    ctx.moveTo(0, -22)
    ctx.lineTo(13, 14)
    ctx.lineTo(0, 8)
    ctx.lineTo(-13, 14)
    ctx.closePath()
    ctx.fillStyle = '#69f6ef'
    ctx.stroke()
    ctx.fill()
    ctx.restore()
  }

  return (p, yaw, active, site) => {
    if (!active) {
      if (expanded) resize(false)
      if (!host.hidden) host.hidden = true
      return
    }
    if (host.hidden) host.hidden = false
    const now = performance.now()
    const changed = !background || selected !== site
    if (!changed && (now < next || (x === p.x && z === p.z && angle === yaw))) return
    background ??= baseMap(data)
    if (changed) {
      selected = site
      const i = sites.indexOf(site)
      picker.value = String(i)
      target.textContent = (i < 0 ? free : name(site, i)) + ' ▾'
      button.setAttribute('aria-label', sitesLabel + ' · ' + target.textContent)
    }
    x = p.x
    z = p.z
    angle = yaw
    next = now + 80
    draw()
  }
}
