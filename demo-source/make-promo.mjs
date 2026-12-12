// Makes the promo video (assets/promo.mp4): four scenes, each recorded and edited by Scenebot's own --demo mode in a
// throwaway profile from pages served here (a made-up chat with an agent, the made-up app on a desktop and on a
// phone, and a picture of the Web scripts view), then put one after another with ffmpeg.
// Run from the website's folder, with the Scenebot repository beside it:  node demo-source/make-promo.mjs [scene]
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve('..', 'Scenebot')
const require = createRequire(root + '/package.json')
const electronPath = require('electron')
const ffmpeg = require('ffmpeg-static')
const web = resolve('.')
const only = process.argv[2]
const keep = process.env.PROMO_KEEP

// The made-up app at one and a half times its size, so a 1920-pixel page looks like the 1280 one and stays sharp.
const app = readFileSync(join(web, 'demo-source', 'app.html'), 'utf8')
const desktop = app.replace('</style>', 'html{zoom:1.5}</style>')
const mobile = app.replace(
  '</style>',
  'header{padding:14px 20px}nav{display:none}main{grid-template-columns:1fr;margin:24px auto;padding:0 20px;gap:20px}h1{font-size:26px}.card{padding:20px}.plans{grid-template-columns:1fr}</style><meta name="viewport" content="width=device-width, initial-scale=1">'
)
const chat = readFileSync(join(web, 'demo-source', 'chat.html'), 'utf8')
const view = '<!doctype html><title>Web scripts</title><style>html,body{margin:0;height:100%;background:#0f1115}img{display:block;width:100%;height:100%;object-fit:cover;object-position:top left}</style><img src="/view.png">'
const server = createServer((req, res) => {
  if (req.url === '/view.png') return res.writeHead(200, { 'content-type': 'image/png' }).end(readFileSync(join(web, 'demo-source', 'shots', 'web-scripts.png')))
  const page = { '/m': mobile, '/chat': chat, '/view': view }[req.url] ?? desktop
  res.writeHead(200, { 'content-type': 'text/html' }).end(page)
})
await new Promise((d) => server.listen(0, '127.0.0.1', d))
const base = `http://127.0.0.1:${server.address().port}`
const profile = mkdtempSync(join(tmpdir(), 'scenebot-shot-promo-'))

const NAVY = '#0f1730'
const BLUE = '#2a4fd6'
const HD = { width: 1920, height: 1080 }
// One line under the picture for the whole scene.
const caption = (text) => ({ id: 'caption', kind: 'text', x: 0.12, y: 0.875, width: 0.8, height: 0.09, start: 0, end: 600, color: '#ffffff', text, fontSize: 0.046, font: 'Segoe UI' })
const canvas = (more) => ({ background: 'gradient', color: NAVY, color2: BLUE, scale: 0.76, x: 0.12, y: 0.085, radius: 0.012, shadow: true, ...more })
const form = (url, pause) => [
  { action: 'goto', url },
  { action: 'click', selector: '#name', pause_ms: pause },
  { action: 'type', selector: '#name', text: 'Design team' },
  { action: 'click', selector: '#email', pause_ms: pause },
  { action: 'type', selector: '#email', text: 'ana@example.com', pause_ms: pause },
  { action: 'click', selector: '[data-plan="Team"]', pause_ms: 900 },
  { action: 'click', selector: '#create' },
  { action: 'wait_for', selector: 'text=Workspace ready' },
  { action: 'wait', ms: 2200 }
]
const card = { kind: 'title', color: '#ffffff', background: NAVY, accent: '#7ad7ff', look: 'gradient' }

const scenes = {
  ask: {
    title: 'Ask',
    script: {
      viewport: HD,
      steps: [
        { action: 'goto', url: base + '/chat' },
        { action: 'click', selector: '#prompt', pause_ms: 500 },
        { action: 'type', selector: '#prompt', text: 'Record a demo of creating a workspace in our app', delay_ms: 38, pause_ms: 500 },
        { action: 'click', selector: '#send' },
        { action: 'wait_for', selector: 'text=Done: create-a-workspace.mp4' },
        { action: 'wait', ms: 1800 }
      ]
    },
    edit: {
      autoZoom: false,
      canvas: canvas({ device: 'window-dots', deviceText: 'your-agent.example' }),
      overlays: [caption('Ask your AI agent for a product demo')],
      intro: { ...card, duration: 2.8, cross: true, kicker: 'Scenebot', text: 'Product demos, made by your *AI agent*' }
    }
  },
  demo: {
    title: 'Demo',
    script: { viewport: HD, steps: form(base + '/', 800) },
    edit: {
      autoZoom: true,
      clickEffect: 'ripple',
      canvas: canvas({ device: 'window-dots', deviceText: 'staging.your-app.example/workspaces/new' }),
      overlays: [caption('Scenebot plays it, records it and edits it')]
    }
  },
  phone: {
    title: 'Phone',
    script: { device: 'phone', steps: form(base + '/m', 500) },
    edit: {
      autoZoom: false,
      // In a wide frame the phone takes about a quarter of the width: the scale is of that, not of the frame.
      reframe: { aspect: '16:9', mode: 'fit' },
      canvas: canvas({ device: 'phone', scale: 0.78, x: 0.4, y: 0.06, radius: 0.02 }),
      overlays: [caption('The same steps, recorded on a phone')]
    }
  },
  keep: {
    title: 'Keep',
    script: { viewport: HD, cursor: false, steps: [{ action: 'goto', url: base + '/view' }, { action: 'wait', ms: 4800 }] },
    edit: {
      autoZoom: false,
      canvas: canvas({}),
      overlays: [caption('Or do it once yourself, and Scenebot keeps the steps')],
      outro: { ...card, duration: 3.4, cross: true, kicker: 'Free for Windows', text: '*scenebot.dev*' }
    }
  }
}

const env = { ...process.env, SCENEBOT_USER_DATA: profile, SCENEBOT_MCP_PORT: '47929', SCENEBOT_WINDOWED: '1', ELECTRON_RENDERER_URL: '' }
try {
  const made = []
  for (const [name, scene] of Object.entries(scenes)) {
    if (only && only !== name) continue
    const file = join(profile, name + '.json')
    writeFileSync(file, JSON.stringify({ ...scene, export: { format: 'mp4', width: 1920 } }))
    const out = join(profile, name + '.mp4')
    const run = await new Promise((done) => {
      const child = spawn(electronPath, [root, '--demo', file, '--out', out], { env })
      let said = ''
      child.stdout.on('data', (c) => (said += c))
      child.stderr.resume()
      child.on('close', (status) => done({ status, said }))
    })
    console.log(name, 'exit', run.status, run.said.trim().split('\n').pop().slice(0, 260))
    if (run.status !== 0) throw new Error('the scene failed: ' + name)
    made.push(out)
    if (keep) copyFileSync(out, join(keep, 'promo-' + name + '.mp4'))
  }
  if (!only) {
    // One after another, each brought to the same size and rate. The scenes have no sound.
    const inputs = made.flatMap((f) => ['-i', f])
    const graph = made.map((_, i) => `[${i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0f1730,fps=30,setsar=1,format=yuv420p[v${i}]`).join(';') + ';' + made.map((_, i) => `[v${i}]`).join('') + `concat=n=${made.length}:v=1:a=0[v]`
    const out = join(web, 'assets', 'promo.mp4')
    const joined = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', graph, '-map', '[v]', '-c:v', 'libx264', '-crf', '19', '-preset', 'slow', '-movflags', '+faststart', out])
    if (joined.status !== 0) throw new Error(String(joined.stderr))
    spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', '8', '-i', out, '-frames:v', '1', '-q:v', '3', join(web, 'assets', 'promo-poster.jpg')])
    console.log('wrote', out)
  }
} finally {
  server.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
