import { createServer } from 'node:http'
import { readdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
const types = {
  '.mp3': 'audio/mpeg',
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.png': 'image/png',
  '.json': 'application/json',
  '.txt': 'text/plain',
}
const assets = new Set([
  ...readdirSync('src'),
  ...readdirSync('dist/vendor').map((name) => 'vendor/' + name),
])
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
  try {
    if (!file.startsWith(resolve('dist') + sep)) throw Error()
    // Only serve built application files, never temporary GIS archives or test output.
    if (path !== '/' && !assets.has(path.slice(1))) throw Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': (types[extname(file)] || 'application/octet-stream') + '; charset=utf-8',
    })
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4178, '127.0.0.1', () => console.log('http://127.0.0.1:4178/'))
