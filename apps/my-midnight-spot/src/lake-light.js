import * as T from 'three'

// Sample the live trail heads after the show has applied fades, cuts and
// shuffle. The two energy-weighted centres are shared by all static batches.
// gain: how strongly bursts tint the ground. Dense, warm shows need less.
export function lakeLight(model, mobile, gain = 1) {
  const sources = [new T.Vector3(), new T.Vector3()]
  const colors = [new T.Vector3(), new T.Vector3()]
  const energy = [0, 0]

  model.traverse((obj) => {
    if (!obj.isMesh || !obj.material.isMeshBasicMaterial || obj.material.transparent) return
    if (!obj.geometry.attributes.normal) obj.geometry.computeVertexNormals()
    const mat = obj.material

    mat.customProgramCacheKey = () => 'shuishe-light-2'
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.lakeSource = { value: sources }
      shader.uniforms.lakeRGB = { value: colors }
      shader.vertexShader =
        `uniform vec3 lakeSource[2], lakeRGB[2];
        varying vec3 shoreLight;
        varying float mountainAir;
      ` +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        vec3 lakePos=(modelMatrix*vec4(transformed,1.)).xyz;
        vec3 lakeNormal=mat3(modelMatrix)*normal;
        shoreLight=vec3(0.);
        for(int i=0;i<2;i++){
          vec3 toBurst=lakeSource[i]-lakePos;
          float d2=dot(toBurst,toBurst);
          float facing=min(1.,abs(dot(lakeNormal,toBurst))*inversesqrt(d2+1.));
          float pool=1./(1.+d2*.000095);
          shoreLight+=lakeRGB[i]*pool*pool*(.19+.81*facing);
        }
        // Use horizontal range so a top-down view stays readable. The mirror
        // camera shares the same distance and haze as the direct view.
        float rangeXZ=length(cameraPosition.xz-lakePos.xz);
        float altitude=abs(cameraPosition.y);
        float valley=1.-smoothstep(22.,174.,lakePos.y);
        mountainAir=(.16*smoothstep(170.,620.,rangeXZ)+.46*smoothstep(580.,2600.,rangeXZ))
          *(.33+.67*valley)*(1.-smoothstep(400.,2400.,altitude));
      `,
        )
      shader.fragmentShader =
        'varying vec3 shoreLight; varying float mountainAir;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        outgoingLight+=shoreLight*(vec3(.205)+.74*min(outgoingLight,vec3(.28)));
        outgoingLight=mix(outgoingLight,vec3(.036,.063,.125),mountainAir);
        #include <opaque_fragment>
      `,
        )
    }
  })
  function update(trace) {
    for (let i = 0; i < 2; i++) {
      energy[i] = 0
      sources[i].setScalar(0)
      colors[i].setScalar(0)
    }
    if (!trace) return
    const { pos, rgb, count, steps } = trace
    for (let j = 0; j < count; j++) {
      const k = j * steps * 6
      const x = pos[k],
        y = pos[k + 1],
        z = pos[k + 2]
      const r = rgb[k],
        g = rgb[k + 1],
        b = rgb[k + 2]
      const weight = Math.max(r, g, b)
      if (weight < 0.001) continue
      const i = x < 4 ? 0 : 1
      energy[i] += weight
      sources[i].x += weight * x
      sources[i].y += weight * y
      sources[i].z += weight * z
      colors[i].x += r
      colors[i].y += g
      colors[i].z += b
    }
    for (let i = 0; i < 2; i++)
      if (energy[i]) {
        sources[i].divideScalar(energy[i])
        const brightness = 1 - Math.exp(-energy[i] / (mobile ? 32 : 90))
        colors[i].multiplyScalar((gain * brightness) / energy[i])
      }
  }
  return { update, sources, colors }
}
