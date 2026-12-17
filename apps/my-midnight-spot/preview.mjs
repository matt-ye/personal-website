import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.png': 'image/png',
  '.json': 'application/json',
  '.txt': 'text/plain',
}
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
  try {
    if (!file.startsWith(resolve('dist') + sep)) throw Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': (types[extname(file)] || 'application/octet-stream') + '; charset=utf-8',
    })
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4178, '127.0.0.1', () => console.log('http://127.0.0.1:4178/'))
