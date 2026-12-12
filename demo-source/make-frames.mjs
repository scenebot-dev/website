// Makes the picture of the frames (assets/shots/frames.webp): the made-up app recorded twice with Scenebot's own
// --demo mode, once as a desktop page inside a browser window and once on a phone inside a phone, in a throwaway
// profile; one picture of each video, side by side. Run from the website's folder, with the Scenebot repository beside it.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve('..', 'Scenebot')
const require = createRequire(root + '/package.json')
const electronPath = require('electron')
const ffmpeg = require('ffmpeg-static')
const web = resolve('.')
const desktop = readFileSync(join(web, 'demo-source', 'app.html'), 'utf8')
// The same app as a phone would get it: one column, no menu.
const mobile = desktop.replace(
  '</style>',
  'header{padding:14px 20px}nav{display:none}main{grid-template-columns:1fr;margin:24px auto;padding:0 20px;gap:20px}h1{font-size:26px}.card{padding:20px}.plans{grid-template-columns:1fr}</style><meta name="viewport" content="width=device-width, initial-scale=1">'
)
const server = createServer((req, res) => res.writeHead(200, { 'content-type': 'text/html' }).end(req.url === '/m' ? mobile : desktop))
await new Promise((d) => server.listen(0, '127.0.0.1', d))
const base = `http://127.0.0.1:${server.address().port}`
const profile = mkdtempSync(join(tmpdir(), 'scenebot-shot-frames-'))
const BACK = '#dfe6f7'
const steps = (url) => [
  { action: 'goto', url },
  { action: 'click', selector: '#name', pause_ms: 300 },
  { action: 'type', selector: '#name', text: 'Design team' },
  { action: 'click', selector: '#email', pause_ms: 300 },
  { action: 'type', selector: '#email', text: 'ana@example.com', pause_ms: 300 },
  { action: 'click', selector: '[data-plan="Team"]', pause_ms: 1500 },
  { action: 'wait', ms: 1500 }
]
const canvas = (device) => ({ background: 'color', color: BACK, scale: 0.8, x: 0.1, y: device === 'phone' ? 0.1 : 0.125, radius: 0.02, shadow: true, device, ...(device === 'phone' ? {} : { deviceText: 'staging.your-app.example/workspaces/new' }) })
const demos = {
  window: { title: 'In a window', script: { viewport: { width: 1280, height: 720 }, steps: steps(base + '/') }, edit: { autoZoom: false, canvas: canvas('window-dots') }, export: { format: 'mp4' } },
  phone: { title: 'On a phone', script: { device: 'phone', steps: steps(base + '/m') }, edit: { autoZoom: false, canvas: canvas('phone') }, export: { format: 'mp4' } }
}
const env = { ...process.env, SCENEBOT_USER_DATA: profile, SCENEBOT_MCP_PORT: '47929', SCENEBOT_WINDOWED: '1', ELECTRON_RENDERER_URL: '' }
try {
  for (const [name, demo] of Object.entries(demos)) {
    const file = join(profile, name + '.json')
    writeFileSync(file, JSON.stringify(demo))
    const run = await new Promise((done) => {
      const child = spawn(electronPath, [root, '--demo', file, '--out', join(profile, name + '.mp4')], { env })
      let out = ''
      child.stdout.on('data', (c) => (out += c))
      child.stderr.resume()
      child.on('close', (status) => done({ status, out }))
    })
    console.log(name, 'exit', run.status, run.out.trim().split('\n').pop().slice(0, 240))
    if (run.status !== 0) throw new Error('the demo failed')
  }
  // The last second of each, at the same height, side by side on the colour they share.
  const png = join(web, 'demo-source', 'shots', 'frames.png')
  const made = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-sseof', '-0.8', '-i', join(profile, 'window.mp4'), '-sseof', '-0.8', '-i', join(profile, 'phone.mp4'), '-filter_complex', '[0:v]scale=-2:900[a];[1:v]scale=-2:900[b];[a][b]hstack', '-frames:v', '1', png])
  if (made.status !== 0) throw new Error(String(made.stderr))
  spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', png, '-quality', '88', join(web, 'assets', 'shots', 'frames.webp')])
  console.log('wrote', png)
} finally {
  server.close()
  await new Promise((r) => setTimeout(r, 500))
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
}
