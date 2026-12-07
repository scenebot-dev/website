// Makes the website's demo video with Scenebot's own --demo mode, of a made-up app served here, in a throwaway
// profile; then opens the project in the editor for screenshots.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
// Run from the website's folder, with the Scenebot repository beside it.
const root = resolve('..', 'Scenebot')
const require = createRequire(root + '/package.json')
const { _electron } = require('playwright-core')
const electronPath = require('electron')
const web = resolve('.')
const page = readFileSync(join(web, 'demo-source', 'app.html'))
const server = createServer((_q, res) => res.writeHead(200, { 'content-type': 'text/html' }).end(page))
await new Promise((d) => server.listen(0, '127.0.0.1', d))
const url = `http://127.0.0.1:${server.address().port}/`
const profile = mkdtempSync(join(tmpdir(), 'scenebot-shot-webdemo-'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const demo = {
  title: 'Create a workspace',
  script: {
    viewport: { width: 1280, height: 720 },
    steps: [
      { action: 'goto', url },
      { action: 'click', selector: '#name', pause_ms: 900 },
      { action: 'type', selector: '#name', text: 'Design team' },
      { action: 'click', selector: '#email', pause_ms: 700 },
      { action: 'type', selector: '#email', text: 'ana@example.com', pause_ms: 700 },
      { action: 'click', selector: '[data-plan="Team"]', pause_ms: 900 },
      { action: 'click', selector: '#create' },
      { action: 'wait_for', selector: 'text=Workspace ready' },
      { action: 'wait', ms: 2500 }
    ]
  },
  edit: { autoZoom: true, clickEffect: 'ripple' },
  export: { format: 'mp4', width: 1280 }
}
// What the page shows of the script: the same, with a readable address.
writeFileSync(join(web, 'assets', 'demo.json'), JSON.stringify({ ...demo, script: { ...demo.script, steps: demo.script.steps.map((s) => (s.url ? { ...s, url: 'https://staging.your-app.example/workspaces/new' } : s)) } }, null, 2))
const file = join(profile, 'demo.json')
writeFileSync(file, JSON.stringify(demo))
const env = { ...process.env, SCENEBOT_USER_DATA: profile, SCENEBOT_MCP_PORT: '47929', SCENEBOT_WINDOWED: '1', ELECTRON_RENDERER_URL: '' }
try {
  const run = await new Promise((done) => {
    const child = spawn(electronPath, [root, '--demo', file, '--out', join(web, 'assets', 'demo.mp4')], { env })
    let out = ''
    child.stdout.on('data', (c) => (out += c))
    child.stderr.resume()
    child.on('close', (status) => done({ status, out }))
  })
  console.log('demo exit', run.status, run.out.trim().split(String.fromCharCode(10)).pop().slice(0, 300))
  if (run.status !== 0) throw new Error('the demo failed')
  const app = await _electron.launch({ executablePath: electronPath, args: [root], env })
  await app.evaluate(({ dialog, shell }) => { shell.openExternal = async () => undefined; shell.openPath = async () => ''; shell.showItemInFolder = () => undefined; dialog.showMessageBox = async () => ({ response: 0, checkboxChecked: false }) })
  await app.firstWindow()
  let main
  for (let i = 0; i < 600 && !main; i++) { main = app.windows().find((w) => /index\.html$/.test(w.url())); if (!main) await sleep(50) }
  await main.waitForFunction(() => !!window.scenebot)
  const dir = await main.evaluate(() => window.scenebot.projectsDir())
  const id = readdirSync(dir)[0]
  const events = JSON.parse(readFileSync(join(dir, id, 'events.json'), 'utf8'))
  console.log('events', events.map((e) => [e.t, e.action]).join(' '))
  const opening = app.waitForEvent('window')
  await main.evaluate((p) => window.scenebot.openEditor(p), id)
  const editor = await opening
  await editor.waitForFunction(() => Number(document.getElementById('trimEnd')?.value) > 1, null, { timeout: 60000 })
  await app.evaluate(({ BrowserWindow }) => { for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && /editor\.html/.test(w.webContents.getURL())) w.setContentSize(1440, 900) })
  await sleep(900)
  const clicks = events.filter((e) => e.action === 'click')
  const at = (clicks[2]?.t ?? 3000) / 1000 + 0.25
  await editor.evaluate((t) => { document.getElementById('video').currentTime = t }, at)
  await sleep(1500)
  await editor.screenshot({ path: join(web, 'assets', 'shots', 'app-editor.png') })
  await editor.locator('#openStyles').click()
  await sleep(900)
  await editor.screenshot({ path: join(web, 'assets', 'shots', 'app-styles.png') })
  await app.close().catch(() => undefined)
} finally {
  server.close()
  await sleep(500)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
}
