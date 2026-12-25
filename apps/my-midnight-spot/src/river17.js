import * as T from 'three'

// A mirrored camera records only the low-resolution river image. Reproject
// world positions into that camera so roll, drone views and stills stay aligned.
export function riverSurface(scene, mobile, bay = false, sizeWorld=1750,lake,south=false) {
  const points=r=>r.map(([x,z])=>new T.Vector2(x,-z))
  const shape=lake&&new T.Shape(points(lake.lake))
  if(shape)shape.holes=lake.islands.map(r=>new T.Path(points(r)))
  const size = mobile ? 192 : 320
  const buffer = new T.WebGLRenderTarget(size, Math.round((size * 16) / 9), { depthBuffer: true })
  const mirror = new T.PerspectiveCamera()
  const view = new T.Matrix4(),
    direction = new T.Vector3(),
    up = new T.Vector3()
  const seconds = { value: 0 }
  const surface = new T.Mesh(
    shape?new T.ShapeGeometry(shape):new T.PlaneGeometry(sizeWorld, sizeWorld),
    new T.ShaderMaterial({
      defines: south ? { ZHISHAN: 1 } : {},
      uniforms: { env: { value: buffer.texture }, viewMirror: { value: view }, seconds },
      vertexShader: `varying vec3 world;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader: `
 uniform sampler2D env;
 uniform mat4 viewMirror;
 uniform float seconds;
 varying vec3 world;
 float hash(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
 }
 void main(){
  vec3 eye=normalize(cameraPosition-world);
  vec2 p=world.xz;
  float t=seconds;
  float d=length(cameraPosition-world);
  float longWave=noise(p*vec2(.11,.46)+vec2(.12*t,-.43*t));
  float ripple=noise(p*vec2(.45,2.8)+longWave+vec2(-.36*t,.75*t));
  float fine=noise(p*vec2(.94,5.)+vec2(.4*t,-1.1*t));
  ${lake?'float distant=smoothstep(170.,720.,d);fine=mix(fine,.5,distant);ripple=mix(ripple,.5,distant);longWave=mix(longWave,.5,.88*distant);':''}
  float swell=(longWave-.5)*.48+(ripple-.5)*.86+(fine-.5)*.45;
  vec4 clip=viewMirror*vec4(world,1.);
  vec2 uv=.5+.5*clip.xy/clip.w;
  vec2 delta=vec2(.008*(fine-.5),swell*.046*(.25+.75*smoothstep(0.,60.,d)))*clamp(230./max(d,1.),.32,1.6);
  // Quieter water inside the marina keeps narrow hulls and short lamp streaks legible.
  float harbour=${bay ? '1.-smoothstep(6.,68.,length(p*vec2(1.,.59)))' : '1.-smoothstep(22.,48.,length((p-vec2(-118.,-169.))*vec2(.65,1.4)))'};
  delta*=1.-.57*harbour;
  #ifdef ZHISHAN
  float radial=length((p-vec2(54.,76.))*vec2(.5,1.));
  float jetWake=sin(radial*2.7-t*4.)*(1.-smoothstep(3.,25.,radial));
  delta*=vec2(.35,.48);
  delta.y+=.003*jetWake;
  #endif
  uv+=delta*${lake?'vec2(.35,.78)':'1.'};
  vec3 c=texture2D(env,uv).rgb;
  vec3 bleed=texture2D(env,uv+vec2(0,.012)).rgb+texture2D(env,uv-vec2(0,.012)).rgb;
  vec3 dark=${bay ? 'vec3(.002,.008,.021)' : 'vec3(.003,.012,.029)'}*(.78+.44*longWave);
  float grazing=pow(1.-abs(eye.y),3.);
  vec3 light=(c*.77+.115*bleed)*vec3(.68,.83,.94)*(.55+.36*grazing)*(.62+1.1*ripple);
  // Pull a little of each bright source into a vertical ripple without a bloom pass.
  vec3 shimmer=max(bleed-vec3(.23),vec3(0.));
  light+=shimmer*(.045+.14*harbour)*(.3+ripple);
  ${lake?'light=light*vec3(.47,.59,.71)/(1.+1.25*light)+shimmer*(.055+.17*ripple)+vec3(.001,.009,.011)*longWave;' : bay ? 'light=light*vec3(.42,.5,.57)/(1.+light*1.25)+vec3(.0,.012,.014)*harbour*(.25+.8*ripple);' : ''}
  ${lake?'float band=smoothstep(.42,.9,swell+.44); light*=.69+.69*band; dark+=vec3(.001,.007,.008)*ripple;':''}
  #ifdef ZHISHAN
  float glint=smoothstep(.36,.94,ripple+.28*(longWave-.5));
  light=(.83*c+.085*bleed)*vec3(.66,.79,.95)*(.5+.45*grazing)*(.7+.52*glint);
  light+=shimmer*(.12+.28*glint);
  dark+=vec3(.001,.012,.019)*(.65+.35*longWave+.15*jetWake);
  #endif
  float edge=smoothstep(.0,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  gl_FragColor=vec4(mix(dark,dark+light,edge),1.);
  #include <colorspace_fragment>
 }`,
    }),
  )
  surface.rotation.x = -Math.PI / 2
  scene.add(surface)
  let elapsed = 0
  return {
    update(t) {
      seconds.value = t
    },
    reflect(renderer, eye, dt) {
      if (eye.position.y <= 0) return
      // Budget reflections separately. A hovering show clock can still have a moving camera.
      elapsed += dt
      if (mobile && dt > 0 && elapsed < 1 / 16) return
      elapsed = 0
      if(south){
        const w=eye.aspect>1?Math.round(size*16/9):size
        const h=eye.aspect>1?size:Math.round(size*16/9)
        if(buffer.width!==w||buffer.height!==h)buffer.setSize(w,h)
      }
      eye.getWorldDirection(direction)
      direction.y *= -1
      up.set(0, 1, 0).applyQuaternion(eye.quaternion)
      mirror.up.set(-up.x, up.y, -up.z)
      mirror.position.copy(eye.position)
      mirror.position.y *= -1
      mirror.lookAt(direction.add(mirror.position))
      mirror.projectionMatrix.copy(eye.projectionMatrix)
      mirror.projectionMatrixInverse.copy(eye.projectionMatrixInverse)
      mirror.updateMatrixWorld()
      view.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const target = renderer.getRenderTarget()
      surface.visible = false
      try {
        renderer.setRenderTarget(buffer)
        renderer.render(scene, mirror)
      } finally {
        surface.visible = true
        renderer.setRenderTarget(target)
      }
    },
    dispose() {
      buffer.dispose()
      surface.geometry.dispose()
      surface.material.dispose()
    },
  }
}
