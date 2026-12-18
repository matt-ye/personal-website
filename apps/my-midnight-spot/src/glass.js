import * as T from 'three'

// Share one set of virtual bursts across every building. Project a radial
// highlight along the reflected eye ray, without a second scene render.
export function glass(mobile, cues) {
  const count = mobile ? 1 : 2
  const sources = cues.map((c) => ({ cue: c, tint: new T.Color(c.tint), strength: 0 }))
  const position = Array.from({ length: count }, () => new T.Vector4())
  const tint = Array.from({ length: count }, () => new T.Vector3())
  const lights = { value: true },
    flash = { value: 0 }
  const windows = []
  function update(time, gain, on) {
    if (lights.value !== on) {
      lights.value = on
      for (const m of windows) m.visible = on
    }
    flash.value = gain
    let first, second
    for (const source of sources) {
      const c = source.cue,
        a = time - c.time
      if (a < 0 || a > 1.65) continue
      source.strength = Math.min(1, c.count / 55) * Math.min(1, a * 14) * (1 - a / 1.65) ** 1.4
      if (!first || source.strength > first.strength) {
        second = first
        first = source
      } else if (!second || source.strength > second.strength) second = source
    }
    for (let i = 0; i < count; i++) {
      const s = i ? second : first
      if (!s) {
        tint[i].setScalar(0)
        position[i].set(0, 0, 0, 0)
        continue
      }
      const a = time - s.cue.time,
        r = s.cue.rays[0]
      const d = s.cue.count < 28 ? 0.42 * (1 - Math.exp(-2 * a)) : 0
      position[i].set(
        r.x + d * r.vx,
        r.y + d * r.vy + 4 * a - 3 * a * a,
        r.z + d * r.vz,
        3 + 20 * (1 - Math.exp(-2 * a)),
      )
      tint[i].set(s.tint.r, s.tint.g, s.tint.b).multiplyScalar(s.strength)
    }
  }
  function coat(mesh, near) {
    mesh.material.customProgramCacheKey = () => (near ? 'glass' + count : 'distant')
    mesh.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        lit: lights,
        flash,
        bursts: { value: position },
        hues: { value: tint },
      })
      shader.vertexShader =
        'uniform bool lit; varying vec3 wall;\n' +
        shader.vertexShader.replace(
          '#include <color_vertex>',
          `
        #include <color_vertex>
        wall=(modelMatrix*vec4(position,1.)).xyz;
        if(!lit)vColor.rgb*=max(max(vColor.r,vColor.g),vColor.b)>.31?.018:.51;
      `,
        )
      if (!near) return
      shader.fragmentShader =
        `varying vec3 wall;
        uniform vec4 bursts[${count}];
        uniform vec3 hues[${count}];
        uniform float flash;
      ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 eye=cameraPosition-wall;
        vec3 n=normalize(cross(dFdx(wall),dFdy(wall)));
        vec3 ray=reflect(-normalize(eye),n);
        float panes=smoothstep(.02,.22,fract(wall.y*1.25));
        for(int j=0;j<${count};j++){
          vec3 delta=bursts[j].xyz-wall;
          float dist=max(1.,length(delta));
          float facing=max(0.,dot(n,delta)/dist);
          float along=max(0.,dot(delta,ray));
          vec3 miss=delta-ray*along;
          float radius=bursts[j].w+dist*.048;
          float r=length(miss)/radius;
          float lobe=max(0.,1.-r*.66);
          float flare=.32*lobe*lobe;
          if(lobe>0. && along>0.){
            float a=atan(miss.y,dot(miss.xz,vec2(n.z,-n.x))+.0001);
            float spoke=pow(.5+.5*cos(${mobile ? '14.*a' : '21.*a+3.*sin(a*7.)'}),8.);
            flare+=lobe*(.12+2.5*spoke)*max(0.,1.-abs(r-.76)*2.6);
          }
          float energy=facing/(1.+dist*dist*.00019);
          diffuseColor.rgb+=hues[j]*energy*(.4+panes*.6)*(.10+flare*4.8);
        }
        float bounce=max(0.,1.-distance(wall,vec3(0.,63.,0.))/192.);
        diffuseColor.rgb+=vec3(.093,.042,.021)*bounce*bounce*flash;
      `,
        )
    }
  }
  return { coat, update, windows }
}
