import * as T from 'three'
import stars from './stars14.js'

const rad = Math.PI / 180
const lat = 25.03396 * rad
const days = (Date.UTC(2026, 11, 31, 16) - Date.UTC(2000, 0, 1, 12)) / 86400000
const meridian = (18.697375 + 24.065709824279 * days) * 15 + 121.5645

// Local horizontal directions for 2027 Jan 1 00:00 Taipei. East, up, south.
export function localStar(ra, dec) {
  const h = (meridian - ra) * rad
  const u = Math.cos(dec * rad),
    v = Math.sin(dec * rad)
  return [
    -u * Math.sin(h),
    v * Math.sin(lat) + u * Math.cos(lat) * Math.cos(h),
    u * Math.sin(lat) * Math.cos(h) - v * Math.cos(lat),
  ]
}

// Same drifting cover attenuates the stars and shades the sky.
export const coverGLSL = `
  uniform sampler2D clouds;
  uniform float wind;
  float cloudCover(vec3 d){
    vec2 p=d.xz*.21/(max(d.y,0.)+.135);
    vec2 drift=wind*vec2(.004,-.0015);
    float n=texture2D(clouds,p-drift).r*.72+texture2D(clouds,3.1*p-2.6*drift).r*.28;
    return smoothstep(.38,.74,n)*smoothstep(.002,.08,d.y);
  }`

export function starField(uniforms) {
  const positions = [],
    photometry = []
  let bright = 0
  for (const [ra, dec, mag, ci] of stars) {
    const direction = localStar(ra, dec)
    if (direction[1] < 0.055) continue
    if (mag <= 3.25) bright++
    positions.push(...direction)
    photometry.push(mag, ci)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('star', new T.Float32BufferAttribute(photometry, 2))
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec2 star;
      varying vec3 direction;
      varying vec3 flux;
      uniform int mode;
      void main(){
        direction=position;
        vec3 view=mat3(viewMatrix)*position;
        gl_Position=projectionMatrix*vec4(1080.*view,1.);
        float b=clamp((star.x+.8)/6.,0.,1.);
        float warm=smoothstep(-.15,1.45,star.y);
        vec3 color=mix(vec3(.75,.86,1.),vec3(1.,.78,.58),warm);
        float dim=smoothstep(.035,mode==1?.35:.20,direction.y);
        float low=mode==1?.1:.42;
        flux=color*dim*mix(.95,low,b);
        gl_PointSize=(mode==1?2.2:3.2)+2.4*(1.-b)*(1.-b);
      }`,
    fragmentShader: `
      ${coverGLSL}
      uniform bool enabled;
      uniform int mode;
      varying vec3 direction;
      varying vec3 flux;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float core=exp(-dot(p,p)*4.2);
        float cover=enabled?cloudCover(direction):0.;
        gl_FragColor=vec4(flux,core*(1.-cover*(mode==1?.96:.78)));
      }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = -10
  return { points, bright, total: positions.length / 3 }
}
