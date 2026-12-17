import * as T from 'three'

// Coordinates are metres in the same local frame as xinyi.json.
export function landmark(height, ring, shell, level, rand, mobile) {
  const [x, z] = ring[0]
  if (height === 273 && Math.abs(x - 236) < 2 && Math.abs(z + 26) < 2) {
    nanshan(shell, level, rand, mobile)
    return true
  }
  return false
}

function nanshan({ face, tri, box }, level, rand, mobile) {
  const y = level(266, -50)
  const plan = [
    [-30, -25],
    [-11, -30],
    [-7, -27],
    [8, -27],
    [11, -30],
    [30, -25],
    [30, 25],
    [11, 30],
    [8, 27],
    [-7, 27],
    [-11, 30],
    [-30, 25],
  ]
  const roof = ([x]) => y + 54.4 - Math.max(0, Math.abs(x) - 9) * 0.22
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length]
    const len = Math.hypot(a[0] - b[0], a[1] - b[1])
    const p = (t, h, extra = 0) => {
      const k = 1 + extra - Math.max(0, h - y - 43) * 0.009
      return [(266 + (a[0] + (b[0] - a[0]) * t) * k) / 5, h, (-50 + (a[1] + (b[1] - a[1]) * t) * k) / 5]
    }
    const A = roof(a),
      B = roof(b)
    const dark = [0x244663, 0x384663, 0x1b2a44, 0x142b43][i % 4]
    face(p(0, y - 0.4), p(1, y - 0.4), p(1, y + 43), p(0, y + 43), dark)
    face(p(0, y + 43), p(1, y + 43), p(1, B), p(0, A), 0x315269)
    face(p(0, A - 0.32, 0.006), p(1, B - 0.32, 0.006), p(1, B, 0.006), p(0, A, 0.006), 0xffdb97)
    tri(p(0, A), p(1, B), [53.2, y + 54, -10], new T.Color(0x556780))
    for (let j = 0; j < 48; j++) {
      const h = y + 1 + j * 0.97
      face(
        p(0, h, 0.005),
        p(1, h, 0.005),
        p(1, h + 0.095, 0.005),
        p(0, h + 0.095, 0.005),
        j > 43 ? 0xffcc7f : 0x698796,
      )
      if (len < 6) continue
      const cols = Math.ceil(len / (mobile ? 8 : 5))
      for (let col = 0; col < cols; col++) {
        if (rand() > 0.38) continue
        const l = (col + 0.08) / cols,
          r = (col + 0.9) / cols
        face(
          p(l, h + 0.18, 0.01),
          p(r, h + 0.18, 0.01),
          p(r, h + 0.62, 0.01),
          p(l, h + 0.62, 0.01),
          rand() < 0.45 ? 0xf6ca88 : 0x87baca,
        )
      }
    }
    const count = Math.ceil(len / (mobile ? 5 : 3))
    for (let j = 0; j < count; j++) {
      const l = j / count,
        r = l + 0.38 / len
      face(p(l, y, 0.02), p(r, y, 0.02), p(r, y + 43, 0.02), p(l, y + 43, 0.02), j ? 0x6a8594 : 0xc9e9ef)
    }
  }
  for (let j = 0; j < 6; j++) {
    box(65, y + 1.35 * j, -10, 14 - j * 0.65, 1.32, 8 - j * 0.45, 0x374c53)
    box(65, y + 1.35 * j + 1.18, -10, 14.2 - j * 0.65, 0.15, 8.2 - j * 0.45, 0xffca87)
  }
}

// Shared uniform, local falloff. Only building surfaces receive reflected light.
export function reflectedLight(mesh, flash) {
  mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.flash = flash
    shader.vertexShader =
      'uniform float flash;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
      #include <color_vertex>
      vec3 d = (modelMatrix * vec4(position, 1.)).xyz - vec3(0., 63., 0.);
      float power = max(0., 1. - length(d) / 192.);
      vColor.rgb += vec3(.36,.17,.068)*power*power*flash;
    `,
      )
  }
}
