import { cpSync, mkdirSync } from 'node:fs'
mkdirSync('dist/vendor', { recursive: true })
cpSync('src', 'dist', { recursive: true })
for (const file of ['three.core.js', 'three.module.js'])
  cpSync('node_modules/three/build/' + file, 'dist/vendor/' + file)
cpSync('node_modules/three/LICENSE', 'dist/vendor/three-license.txt')
cpSync('node_modules/three/examples/jsm/controls/OrbitControls.js', 'dist/vendor/OrbitControls.js')
