// Receives the pictures from bake.js and puts them in src/pictures. Only listens on this computer.
import { createServer } from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const into = fileURLToPath(new URL('../../src/pictures/', import.meta.url))
const from = /^http:\/\/localhost:\d+$/

// The dev server reloads the baking page whenever a picture changes, so they are all written together
// once no more are coming, and one that is the same as before is left alone.
const held = new Map()
let quiet
const keep = async () => {
  for (const [name, bytes] of held) {
    held.delete(name)
    const old = await readFile(into + name).catch(() => null)
    if (!old?.equals(bytes)) await writeFile(into + name, bytes)
  }
  console.log('Saved.')
}

createServer(async (req, res) => {
  const name = req.url.slice(1)
  if (!from.test(req.headers.origin ?? '') || !/^((cut|painted)-\d+-[sl]|glass-(sheet|face)|hibiscus-(plant|leaf|bud|cup|column|flower|petal-[0-3]))\.webp$|^sizes\.json$/.test(name)) return res.writeHead(403).end()
  res.setHeader('access-control-allow-origin', req.headers.origin)
  const parts = []
  for await (const part of req) parts.push(part)
  if (req.method === 'POST') {
    held.set(name, Buffer.concat(parts))
    clearTimeout(quiet)
    quiet = setTimeout(keep, 4000)
  }
  res.end()
}).listen(5199, 'localhost', () => console.log('Ready. Open /tools/bake/index.html on the dev server.'))
